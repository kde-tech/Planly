/* Planly · widget key management. Needs the access code (the app sends it), never a widget key.
   POST /api/widget-key  { code, action }
     action "status" → { exists, created }
     action "create" → { key, created }   a new key; the previous one stops working at once
     action "delete" → { exists:false }
   Optional "slot" (a-z0-9, up to 24): a separate key of one device (the Android app makes its own),
     kept apart from the main key, so making or deleting one never touches the other. The answer repeats the slot.
   Stored in KV: "wk:<sha256(key)>" → code, "wc:<code>" → { h: sha256(key), created } (a slot: "wc:<code>:<slot>").  */
import core from '../../server/widget-core.js';

const CODE_RE = /^[A-Za-z0-9-]{8,64}$/;
const SLOT_RE = /^[a-z0-9]{1,24}$/;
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

  const slot = body.slot == null || body.slot === '' ? '' : String(body.slot);
  if (slot && !SLOT_RE.test(slot)) return json({ error: 'bad_slot' }, 400);
  const tag = slot ? { slot } : {};                            // a code has no ":" — the slot record cannot collide

  const KV = env.PLANLY_SYNC, ck = 'wc:' + code + (slot ? ':' + slot : '');
  let cur = null;
  try { cur = JSON.parse(await KV.get(ck) || 'null'); } catch { cur = null; }
  const action = body.action;

  if (action === 'status') return json(Object.assign({ exists: !!cur, created: cur ? cur.created : 0 }, tag));

  if (action === 'create' || action === 'delete') {
    if (cur && cur.h) await KV.delete('wk:' + cur.h);          // the old key dies first
    if (action === 'delete') { await KV.delete(ck); return json(Object.assign({ exists: false }, tag)); }
    const key = core.newKey(), h = await core.hashKey(key), created = Date.now();
    await KV.put('wk:' + h, code);
    await KV.put(ck, JSON.stringify({ h, created }));
    return json(Object.assign({ key, created }, tag));
  }
  return json({ error: 'bad_action' }, 400);
}

export async function onRequest() { return json({ error: 'method_not_allowed' }, 405); }
