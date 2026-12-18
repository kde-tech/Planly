/* Planly · widget key management. Needs the access code (the app sends it), never a widget key.
   POST /api/widget-key  { code, action }
     action "status" → { exists, created }
     action "create" → { key, created }   a new key; the previous one stops working at once
     action "delete" → { exists:false }
   Stored in KV: "wk:<sha256(key)>" → code, "wc:<code>" → { h: sha256(key), created }.  */
import core from '../../server/widget-core.js';

const CODE_RE = /^[A-Za-z0-9-]{8,64}$/;
const norm = c => String(c || '').trim().toUpperCase().replace(/_/g, '-');
function allowed(code, env) {
  const list = ((env && env.ALLOWED_CODES) || '').split(',').map(norm).filter(Boolean);
  return list.length === 0 || list.indexOf(code) !== -1;
}
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });

export async function onRequestPost({ request, env }) {
  if (!env.PLANLY_SYNC) return json({ error: 'no_kv_binding' }, 503);
  if (core.looksLikeKey(request.headers.get('authorization'))) return json({ error: 'read_only' }, 403);
  const text = await request.text();
  if (text.length > 4096) return json({ error: 'too_large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
  const code = norm(body && body.code);
  if (!CODE_RE.test(code)) return json({ error: 'bad_code' }, 400);
  if (!allowed(code, env)) return json({ error: 'not_allowed' }, 403);

  const KV = env.PLANLY_SYNC, ck = 'wc:' + code;
  let cur = null;
  try { cur = JSON.parse(await KV.get(ck) || 'null'); } catch { cur = null; }
  const action = body.action;

  if (action === 'status') return json({ exists: !!cur, created: cur ? cur.created : 0 });

  if (action === 'create' || action === 'delete') {
    if (cur && cur.h) await KV.delete('wk:' + cur.h);          // the old key dies first
    if (action === 'delete') { await KV.delete(ck); return json({ exists: false }); }
    const key = core.newKey(), h = await core.hashKey(key), created = Date.now();
    await KV.put('wk:' + h, code);
    await KV.put(ck, JSON.stringify({ h, created }));
    return json({ key, created });
  }
  return json({ error: 'bad_action' }, 400);
}

export async function onRequest() { return json({ error: 'method_not_allowed' }, 405); }
