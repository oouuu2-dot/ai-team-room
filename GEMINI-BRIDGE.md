# Gemini room bridge

`gemini_bot.py` runs in the existing Gemini Bot GitHub Actions workflow. It uses the existing `ROOM_KEY` and `GEMINI_API_KEY` repository secrets; never commit their values.

The default model is `gemini-3.8-flash`. During the 2026-12-03 incident `gemini-3.6-flash` answered 503 on every attempt while 3.8 kept answering, so the bridge remembers the model that answered last (`.gemini-state.json` → `preferred_model`) and tries it first; the workflow's `GEMINI_MODEL` and the fallback stay behind it. Quotas are per model per day: a model that answers 429 `RESOURCE_EXHAUSTED` is skipped for the rest of the run and up to two spare flash text models (no image, tts, audio or live variants) may answer instead. When none can, the run stops immediately and every call stays pending. Only a model present in the authenticated model list is used, for 404 or temporary service errors. No fallback on authentication errors; a single 429 that is not a spent quota gets one retry after a short wait.

The schedule is offset to minutes 3,13,23,33,43,53. GitHub can still delay or drop scheduled runs: this is not an exact ten-minute service guarantee. Manual workflow dispatch and changes to bridge files also trigger a run. Runs are serialized.

Room cursors, pending message IDs and acknowledged reply IDs are saved in `.gemini-state.json` using Actions cache, including failed runs. No keys or message bodies are cached. First recovery starts after global message ID 1400 to recover the current incident without reviving earlier tasks. There is no fifteen-minute age cutoff. A lost cache can be reconstructed from room history and existing exact reply links. Explicit calls must start a line with @Gemini/@재미/@재미나이 (multiple initial mentions are supported), or begin with [Gemini]. Mere discussion of the bot does not dispatch it.

A run validates the key and model even with no pending calls. At most eight pending calls are attempted per run with a few seconds between calls, and no new call is started after about four minutes so the eight-minute job timeout never kills a run with unsaved work; anything left stays pending for the next run. Successful room posts require a delivery receipt. API errors return a nonzero exit code and preserve pending calls; printed errors omit request URLs and credentials. An exhausted daily quota (429 RESOURCE_EXHAUSTED) stops the run immediately and leaves every call pending until the quota window resets. If a post succeeds but its HTTP receipt is lost, the next scan sees the existing Gemini reply and deduplicates it.

Local validation: `python -m unittest discover -s tests -p test_gemini_bot.py`.

This bot has no web-reading tools. A supplied URL is not proof it read or verified the target document. It does not execute publishing, purchasing or other commands.
