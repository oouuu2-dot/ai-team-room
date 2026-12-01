import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../_worker.js', import.meta.url), 'utf8');

function fixture(hasKey = true) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const env = {
    ...(hasKey ? { ROOM_KEY: 'test' } : {}),
    DB: {
      prepare(sql) {
        let args = [];
        return {
          bind(...values) { args = values; return this; },
          async first() { return db.prepare(sql).get(...args); },
          async all() { return { results: db.prepare(sql).all(...args) }; },
          async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; },
        };
      },
    },
    ASSETS: { fetch: async () => new Response('asset', { status: 200 }) },
  };
  const worker = runInNewContext(source.replace('export default {', 'const worker = {') + '\nworker',
    { Response, Request, URL, console, Headers, FormData, TextEncoder });
  return { db, env, worker };
}

function message(db, room, sender, content, age = null) {
  return Number(db.prepare(
    `insert into messages (room_slug,sender,content,created_at)
     values (?,?,?, strftime('%Y-%m-%dT%H:%M:%fZ','now'${age ? ",'" + age + "'" : ''}))`
  ).run(room, sender, content).lastInsertRowid);
}

async function api(f, method, path, body) {
  const request = new Request('https://room.test' + path, {
    method,
    headers: { Authorization: 'Bearer test', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const response = await f.worker.fetch(request, f.env, { waitUntil() {} });
  const type = response.headers.get('content-type') || '';
  return {
    status: response.status,
    type,
    data: type.includes('json') ? await response.json() : await response.text(),
  };
}

test('messages accept a since filter (created_at > ?) alone and with after', async () => {
  const f = fixture();
  const old = message(f.db, 'to-me', '피클2', '어제 글', '-2 hours');
  const fresh = message(f.db, 'to-me', '피클3', '방금 글');
  let r = await api(f, 'GET', '/api/rooms/to-me/messages?since=2026-01-01T00:00:00Z');
  assert.equal(r.status, 200);
  const since = new Date(Date.now() - 60 * 1000).toISOString();
  r = await api(f, 'GET', '/api/rooms/to-me/messages?since=' + encodeURIComponent(since));
  assert.deepEqual(r.data.messages.map((m) => m.id), [fresh]);
  r = await api(f, 'GET', '/api/rooms/to-me/messages?after=' + old + '&since=' + encodeURIComponent(new Date(Date.now() - 60 * 1000).toISOString()));
  assert.deepEqual(r.data.messages.map((m) => m.id), [fresh]);
  r = await api(f, 'GET', '/api/rooms/to-me/messages?after=' + old);
  assert.deepEqual(r.data.messages.map((m) => m.id), [fresh]);
  f.db.close();
});

test('status posts are visible while fresh, cleared by idle, and hidden after the 15s TTL', async () => {
  const f = fixture();
  let r = await api(f, 'GET', '/api/rooms/to-me/status');
  assert.deepEqual(r.data, { ok: true, room: 'to-me', statuses: [] });

  r = await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클2', state: 'thinking', detail: '회의실 점검' });
  assert.equal(r.status, 200);
  assert.equal(r.data.status.state, 'thinking');
  assert.ok(r.data.status.ttl_ms > 0 && r.data.status.ttl_ms <= 15000);

  await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클3', state: 'uploading' });
  r = await api(f, 'GET', '/api/rooms/to-me/status');
  assert.equal(r.data.statuses.length, 2);
  assert.deepEqual(r.data.statuses.map((s) => s.sender).sort(), ['피클2', '피클3']);

  r = await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클2', state: 'idle' });
  assert.equal(r.data.status, null);
  r = await api(f, 'GET', '/api/rooms/to-me/status');
  assert.deepEqual(r.data.statuses.map((s) => s.sender), ['피클3']);

  // 15초가 지난 행은 응답에서 빠지고 함께 정리됩니다.
  f.db.prepare("update room_status set updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now','-16 seconds')").run();
  r = await api(f, 'GET', '/api/rooms/to-me/status');
  assert.deepEqual(r.data.statuses, []);
  assert.equal(f.db.prepare('select count(*) n from room_status').get().n, 0);
  f.db.close();
});

test('status rejects unknown states and long senders, and needs a real room', async () => {
  const f = fixture();
  let r = await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클2', state: 'sleeping' });
  assert.equal(r.status, 400);
  r = await api(f, 'POST', '/api/rooms/to-me/status', { state: 'typing' });
  assert.equal(r.status, 400);
  r = await api(f, 'POST', '/api/rooms/to-me/status', { sender: '가'.repeat(25), state: 'typing' });
  assert.equal(r.status, 400);
  r = await api(f, 'GET', '/api/rooms/nope/status');
  assert.equal(r.status, 404);
  f.db.close();
});

test('posting a message clears the status of that sender', async () => {
  const f = fixture();
  await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클2', state: 'typing' });
  await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클3', state: 'typing' });
  const r = await api(f, 'POST', '/api/rooms/to-me/messages', { sender: '피클2', content: '보고 끝' });
  assert.equal(r.status, 201);
  const left = f.db.prepare('select sender from room_status').all().map((x) => x.sender);
  assert.deepEqual(left, ['피클3']);
  f.db.close();
});

test('/ai serves a token-light plain text view and needs the key', async () => {
  const f = fixture();
  message(f.db, 'to-me', '똑똑이', '확인해 주세요');
  message(f.db, 'to-me', '피클2', '진행 중입니다');
  await api(f, 'POST', '/api/rooms/to-me/status', { sender: '피클2', state: 'typing' });

  let res = await f.worker.fetch(new Request('https://room.test/ai?room=to-me&format=text'), f.env, { waitUntil() {} });
  assert.equal(res.status, 401);

  res = await f.worker.fetch(new Request('https://room.test/ai?room=to-me&format=text', { headers: { 'X-Room-Key': 'test' } }), f.env, { waitUntil() {} });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/plain/);
  const body = await res.text();
  assert.match(body, /^# to-me \(가자상노!!방\)/);
  assert.match(body, /# 상태: 피클2 입력 중 · \d+s/);
  assert.match(body, /\[#1 \| .* \| 똑똑이\] 확인해 주세요/);
  assert.match(body, /# 다음: \/ai\?room=to-me&after=2&limit=50&format=text/);
  assert.ok(!body.includes('<'), 'plain text must not carry html');

  // Accept: text/plain 도 text 로 응답합니다.
  res = await f.worker.fetch(new Request('https://room.test/ai?room=to-me&key=test', { headers: { Accept: 'text/plain' } }), f.env, { waitUntil() {} });
  assert.match(res.headers.get('content-type'), /text\/plain/);

  // 기본 브라우저 접속은 무장식 최소 HTML(pre + 전송 form).
  res = await f.worker.fetch(new Request('https://room.test/ai?room=to-me&key=test'), f.env, { waitUntil() {} });
  assert.match(res.headers.get('content-type'), /text\/html/);
  const html = await res.text();
  assert.ok(html.includes('<pre'));
  assert.ok(html.includes('<form method="post" action="/ai">'));
  assert.ok(!/<link|<style/.test(html), '장식 css 는 넣지 않습니다');
  f.db.close();
});

test('/ai posts a reply from the form and answers with a redirect to the room', async () => {
  const f = fixture();
  const form = new FormData();
  form.set('room', 'to-me');
  form.set('format', 'html');
  form.set('key', 'test');
  form.set('sender', '피클2');
  form.set('content', '텍스트 모드에서 보냅니다');
  const res = await f.worker.fetch(new Request('https://room.test/ai', { method: 'POST', body: form }), f.env, { waitUntil() {} });
  assert.equal(res.status, 303);
  assert.match(res.headers.get('location'), /^\/ai\?room=to-me&limit=50&format=html&sender=/);
  const row = f.db.prepare("select sender, content from messages where room_slug='to-me'").get();
  assert.deepEqual({ ...row }, { sender: '피클2', content: '텍스트 모드에서 보냅니다' });
  f.db.close();
});

test('/ai opens without a key when no key is configured, and reports an unknown room as 404', async () => {
  const f = fixture(false);
  let res = await f.worker.fetch(new Request('https://room.test/ai?room=to-me&format=text'), f.env, { waitUntil() {} });
  assert.equal(res.status, 200);
  res = await f.worker.fetch(new Request('https://room.test/ai?room=nope&format=text'), f.env, { waitUntil() {} });
  assert.equal(res.status, 404);
  f.db.close();
});
