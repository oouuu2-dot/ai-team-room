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

function message(db, room, sender, content) {
  return Number(db.prepare(
    `insert into messages (room_slug,sender,content,created_at)
     values (?,?,?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))`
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

test('read state starts empty, saves a message id, and reports the room latest id', async () => {
  const f = fixture();
  const first = message(f.db, 'to-me', '피클2', '첫 글');
  const second = message(f.db, 'to-me', '피클3', '둘째 글');

  let r = await api(f, 'GET', '/api/rooms/to-me/read');
  assert.equal(r.status, 200);
  assert.deepEqual(
    { ...r.data, latest_id: undefined },
    { ok: true, room: 'to-me', viewer: 'all', last_read_message_id: 0, updated_at: null, synced: false, latest_id: undefined }
  );
  assert.equal(r.data.latest_id, second);

  r = await api(f, 'POST', '/api/rooms/to-me/read', { message_id: first });
  assert.equal(r.status, 200);
  assert.equal(r.data.last_read_message_id, first);
  assert.ok(r.data.updated_at);

  r = await api(f, 'GET', '/api/rooms/to-me/read');
  assert.equal(r.data.last_read_message_id, first);
  assert.equal(r.data.synced, true);

  // 덮어쓰기(마지막에 찍은 값이 이긴다)
  r = await api(f, 'POST', '/api/rooms/to-me/read', { last_read_message_id: second });
  assert.equal(r.data.last_read_message_id, second);
  assert.equal(f.db.prepare('select count(*) n from room_read_state').get().n, 1);
  f.db.close();
});

test('read state keeps the shared cursor and each viewer apart', async () => {
  const f = fixture();
  const a = message(f.db, 'to-me', '똑똑이', '하나');
  const b = message(f.db, 'to-me', '피클2', '둘');

  await api(f, 'POST', '/api/rooms/to-me/read', { message_id: b });
  await api(f, 'POST', '/api/rooms/to-me/read?viewer=' + encodeURIComponent('피클3'), { message_id: a });

  let r = await api(f, 'GET', '/api/rooms/to-me/read');
  assert.equal(r.data.viewer, 'all');
  assert.equal(r.data.last_read_message_id, b);
  r = await api(f, 'GET', '/api/rooms/to-me/read?viewer=' + encodeURIComponent('피클3'));
  assert.equal(r.data.viewer, '피클3');
  assert.equal(r.data.last_read_message_id, a);
  // 다른 사람(행이 없는 viewer)은 0
  r = await api(f, 'GET', '/api/rooms/to-me/read?viewer=' + encodeURIComponent('피클5'));
  assert.equal(r.data.last_read_message_id, 0);
  f.db.close();
});

test('read state is per room and rejects ids that are not in the room', async () => {
  const f = fixture();
  const toMe = message(f.db, 'to-me', '피클2', '가자상노 글');
  const other = message(f.db, 'instagram', '피클1', '인스타방 글');

  await api(f, 'POST', '/api/rooms/to-me/read', { message_id: toMe });
  let r = await api(f, 'GET', '/api/rooms/instagram/read');
  assert.equal(r.data.last_read_message_id, 0);

  r = await api(f, 'POST', '/api/rooms/to-me/read', { message_id: other });
  assert.equal(r.status, 400);
  r = await api(f, 'POST', '/api/rooms/to-me/read', { message_id: toMe + 999 });
  assert.equal(r.status, 400);
  r = await api(f, 'POST', '/api/rooms/to-me/read', {});
  assert.equal(r.status, 400);
  r = await api(f, 'POST', '/api/rooms/to-me/read', { message_id: 'abc' });
  assert.equal(r.status, 400);
  r = await api(f, 'GET', '/api/rooms/nope/read');
  assert.equal(r.status, 404);
  f.db.close();
});

test('read state can be reset to zero and deleted', async () => {
  const f = fixture();
  const id = message(f.db, 'to-me', '피클2', '글');
  await api(f, 'POST', '/api/rooms/to-me/read', { message_id: id });

  let r = await api(f, 'POST', '/api/rooms/to-me/read', { message_id: 0 });
  assert.equal(r.status, 200);
  assert.equal(r.data.last_read_message_id, 0);

  await api(f, 'POST', '/api/rooms/to-me/read', { message_id: id, viewer: 'sync-test' });
  r = await api(f, 'DELETE', '/api/rooms/to-me/read?viewer=sync-test');
  assert.equal(r.status, 200);
  assert.equal(r.data.last_read_message_id, 0);
  assert.equal(f.db.prepare("select count(*) n from room_read_state where viewer='sync-test'").get().n, 0);
  f.db.close();
});

test('read state needs the room key like every other api', async () => {
  const f = fixture();
  const res = await f.worker.fetch(new Request('https://room.test/api/rooms/to-me/read'), f.env, { waitUntil() {} });
  assert.equal(res.status, 401);
  const post = await f.worker.fetch(new Request('https://room.test/api/rooms/to-me/read', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message_id: 0 }),
  }), f.env, { waitUntil() {} });
  assert.equal(post.status, 401);
  f.db.close();
});

test('docs mention the read endpoints', async () => {
  const f = fixture();
  let r = await api(f, 'GET', '/api/docs?format=json');
  const paths = r.data.endpoints.map((e) => e.method + ' ' + e.path);
  assert.ok(paths.includes('GET /api/rooms/:slug/read?viewer=<name>'));
  assert.ok(paths.includes('POST /api/rooms/:slug/read'));
  assert.ok(paths.includes('DELETE /api/rooms/:slug/read?viewer=<name>'));
  r = await api(f, 'GET', '/api/docs');
  assert.match(r.data, /POST \/api\/rooms\/:slug\/read/);
  f.db.close();
});
