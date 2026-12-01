#!/usr/bin/env python3
"""Publish an Instagram Reel (video) through the Instagram Graph API.

Reads configuration from environment variables so it can run inside a
GitHub Actions workflow (see .github/workflows/ig-publish.yml).

Env:
  IG_USER_ID      Instagram Business/Creator account id
  VIDEO_URL       public HTTPS URL of the mp4 (Meta downloads it itself)
  CAPTION         caption text (may be empty)
  FIRST_COMMENT   first comment to post after publish (may be empty)
  IG_TOKEN        access token (resolved by the workflow from secret_name)
  CHECK_ONLY      "true" -> only verify token + endpoint, no publish
  SKIP_PUBLISH    "true" -> create container and wait for FINISHED, but do not publish
  POLL_TIMEOUT    seconds to wait for container status_code=FINISHED (default 600)

Outputs (written to $GITHUB_OUTPUT when present):
  host, username, container_id, media_id, permalink, comment_id
"""

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API_VERSION = os.environ.get("IG_API_VERSION", "v22.0")
HOSTS = ["graph.facebook.com", "graph.instagram.com"]

# The workflow passes only IG_TOKEN=<value> here; when IG_TOKEN is not set, the
# token is looked up by SECRET_NAME (e.g. SECRET_NAME=IG_TOKEN_SILRING_H reads
# the env var IG_TOKEN_SILRING_H that the workflow maps from repository secrets).
token = os.environ.get("IG_TOKEN", "").strip()
if not token:
    _name = os.environ.get("SECRET_NAME", "").strip().upper()
    if _name:
        token = os.environ.get(_name, "").strip()
        if token:
            print(f"token resolved from env {_name} (length {len(token)})", flush=True)

user_id = os.environ.get("IG_USER_ID", "").strip()
video_url = os.environ.get("VIDEO_URL", "").strip()
caption = os.environ.get("CAPTION", "")
first_comment = os.environ.get("FIRST_COMMENT", "").strip()
check_only = os.environ.get("CHECK_ONLY", "").strip().lower() in ("1", "true", "yes")
skip_publish = os.environ.get("SKIP_PUBLISH", "").strip().lower() in ("1", "true", "yes")
poll_timeout = int(os.environ.get("POLL_TIMEOUT", "600"))

outputs = {}


def emit_output(key, value):
    outputs[key] = value
    path = os.environ.get("GITHUB_OUTPUT")
    if path:
        with open(path, "a", encoding="utf-8") as fh:
            fh.write(f"{key}={value}\n")


def log(msg):
    print(msg, flush=True)


def call(host, method, path, params=None, data=None):
    """Call the Graph API and return (status, parsed_or_text)."""
    qs = ""
    if params:
        qs = "?" + urllib.parse.urlencode(params)
    url = f"https://{host}/{API_VERSION}/{path}{qs}"
    body = None
    headers = {"Authorization": f"Bearer {token}"}
    if data is not None:
        body = urllib.parse.urlencode(data).encode()
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            raw = resp.read().decode("utf-8", "replace")
            status = resp.status
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "replace")
        status = exc.code
    except Exception as exc:  # network level failure
        return 0, {"error": {"message": f"{type(exc).__name__}: {exc}"}}
    try:
        return status, json.loads(raw)
    except json.JSONDecodeError:
        return status, raw


def fail(msg, extra=None):
    log(f"::error::{msg}")
    if extra is not None:
        log("RAW RESPONSE:")
        log(extra if isinstance(extra, str) else json.dumps(extra, ensure_ascii=False, indent=2))
    sys.exit(1)


if not token:
    fail("Access token is empty. Check that the Actions secret named by secret_name exists in this repository.")
if not user_id:
    fail("ig_user_id is empty.")

# ---------------------------------------------------------------- 1) token test
chosen_host = None
account = None
attempts = []
for host in HOSTS:
    status, payload = call(host, "GET", user_id, {"fields": "id,username"})
    attempts.append({"host": host, "http_status": status, "response": payload})
    log(f"[token test] {host} -> HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
    if status == 200 and isinstance(payload, dict) and "error" not in payload:
        chosen_host = host
        account = payload
        break

if not chosen_host:
    fail("Token could not read account info on graph.facebook.com or graph.instagram.com.", json.dumps(attempts, ensure_ascii=False, indent=2))

emit_output("host", chosen_host)
emit_output("username", account.get("username", ""))
log(f"OK: using {chosen_host}, account @{account.get('username')} (id {account.get('id')})")
log(f"VIDEO_URL={video_url}")
if video_url:
    try:
        head = urllib.request.Request(video_url, method="HEAD")
        with urllib.request.urlopen(head, timeout=60) as r:
            log(f"OK: video_url reachable, HTTP {r.status}, content-type={r.headers.get('Content-Type')}, "
                f"content-length={r.headers.get('Content-Length')}")
    except Exception as exc:
        log(f"::warning::HEAD on video_url failed ({exc}); continuing anyway")

# ------------------------------------------- 1b) facebook page linkage probe
# Runs during CHECK_ONLY so we can learn which Facebook Pages this token can
# manage and whether the IG account is linked to one of them.
def probe_pages():
    status, payload = call("graph.facebook.com", "GET", "me", {"fields": "id,name"})
    log(f"[me] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
    status, payload = call("graph.facebook.com", "GET", "me/accounts", {
        "fields": "id,name,link,category,fan_count,instagram_business_account{id,username}",
        "limit": "50",
    })
    log(f"[me/accounts] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
    status, payload = call("graph.facebook.com", "GET", "me/permissions")
    log(f"[me/permissions] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")


if check_only or os.environ.get("PAGES_CHECK", "").strip().lower() in ("1", "true", "yes"):
    probe_pages()

if check_only:
    log("CHECK_ONLY=true -> stopping before creating a container.")
    sys.exit(0)

if not video_url:
    fail("video_url is required to publish.")

# ------------------------------------------------------- 2) create the container
status, payload = call(chosen_host, "POST", f"{user_id}/media", data={
    "media_type": "REELS",
    "video_url": video_url,
    "caption": caption,
    "share_to_feed": "true",
})
log(f"[create container] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
if status != 200 or "id" not in payload:
    fail("Reels container creation failed.", payload)
container_id = payload["id"]
emit_output("container_id", container_id)
log(f"container_id={container_id}")

# --------------------------------------------------------------- 3) poll status
deadline = time.time() + poll_timeout
last = None
while time.time() < deadline:
    status, payload = call(chosen_host, "GET", container_id, {"fields": "status_code,status"})
    code = payload.get("status_code") if isinstance(payload, dict) else None
    if code != last:
        log(f"[status] HTTP {status} {json.dumps(payload, ensure_ascii=False)}")
        last = code
    if code == "FINISHED":
        break
    if code in ("ERROR", "EXPIRED"):
        fail(f"Container ended with status_code={code}.", payload)
    time.sleep(10)
else:
    fail(f"Container {container_id} did not reach FINISHED within {poll_timeout}s.", payload)

if skip_publish:
    log("SKIP_PUBLISH=true -> container is ready but was not published.")
    sys.exit(0)

# ---------------------------------------------------------------- 4) publish it
status, payload = call(chosen_host, "POST", f"{user_id}/media_publish", data={"creation_id": container_id})
log(f"[publish] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
if status != 200 or "id" not in payload:
    fail("media_publish failed.", payload)
media_id = payload["id"]
emit_output("media_id", media_id)
log(f"media_id={media_id}")

# -------------------------------------------------------------- 5) permalink
permalink = ""
for _ in range(6):
    status, payload = call(chosen_host, "GET", media_id, {"fields": "permalink,media_type,media_product_type,timestamp"})
    log(f"[media] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
    if isinstance(payload, dict) and payload.get("permalink"):
        permalink = payload["permalink"]
        break
    time.sleep(5)
emit_output("permalink", permalink)

# --------------------------------------------------------- 6) first comment
if first_comment:
    status, payload = call(chosen_host, "POST", f"{media_id}/comments", data={"message": first_comment})
    log(f"[first comment] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")
    if status == 200 and isinstance(payload, dict) and "id" in payload:
        emit_output("comment_id", payload["id"])
    else:
        fail("Reel was published but the first comment failed.", payload)
else:
    log("No first_comment given, skipped.")

# ------------------------------------------------------------------ 7) verify
status, payload = call(chosen_host, "GET", media_id, {
    "fields": "id,permalink,media_type,media_product_type,timestamp,username,caption,comments_count,like_count",
})
log(f"[verify] HTTP {status}: {json.dumps(payload, ensure_ascii=False)}")

log("DONE " + json.dumps(outputs, ensure_ascii=False))
summary = os.environ.get("GITHUB_STEP_SUMMARY")
if summary:
    with open(summary, "a", encoding="utf-8") as fh:
        fh.write("### Instagram Reel published\n\n")
        fh.write(f"- account: @{outputs.get('username','')} ({user_id}) on `{chosen_host}`\n")
        fh.write(f"- media_id: `{media_id}`\n")
        fh.write(f"- permalink: {permalink}\n")
        if outputs.get("comment_id"):
            fh.write(f"- first comment id: `{outputs['comment_id']}`\n")
