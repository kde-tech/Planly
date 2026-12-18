/* Planly · read-only data for home-screen widgets (Scriptable).
   GET /api/widget?from=YYYY-MM-DD&to=YYYY-MM-DD[&detail=YYYY-MM-DD]   (at most 42 days)
       task titles only for 14 days from detail (default from); other days: counts (left, total) and marks
       Authorization: Bearer <widget key>              (never in the URL: a key in the query is ignored)
   200 { v, from, to, days:[{date,color,names,left,total,tasks}], ranges, ddays }
   401 (empty) unknown, revoked or missing key — nothing about the planner is returned
   The key can only read this slice: no writes, no deletes, no full document.  */
import core from '../../server/widget-core.js';

const unauthorized = () => new Response(null, { status: 401, headers: { 'cache-control': 'no-store' } });
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });

export async function onRequestGet({ request, env }) {
  if (!env.PLANLY_SYNC) return json({ error: 'no_kv_binding' }, 503);
  const key = core.bearer(request.headers.get('authorization'));
  if (!key) return unauthorized();
  const code = await env.PLANLY_SYNC.get('wk:' + await core.hashKey(key));
  if (!code) return unauthorized();

  const url = new URL(request.url);
  const range = core.parseRange(url.searchParams.get('from'), url.searchParams.get('to'), url.searchParams.get('detail'));
  if (range.error) return json(range, 400);

  // the same record /api/sync writes; cacheTtl 30 = the shortest edge cache KV allows (default 60 s)
  const raw = await env.PLANLY_SYNC.get('doc:' + code, { cacheTtl: 30 });
  let stored = null;
  try { stored = raw ? JSON.parse(raw) : null; } catch { stored = null; }
  // the planner has not changed since the widget's last answer: 304 without a body (the PC widget polls every few seconds)
  const tag = core.widgetTag(stored, range);
  const head = { etag: tag, 'cache-control': 'no-store' };
  if (core.tagMatches(request.headers.get('if-none-match'), tag)) return new Response(null, { status: 304, headers: head });
  return new Response(JSON.stringify(core.buildWidget(stored && stored.doc, range)),
    { status: 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, head) });
}

/* everything except GET: refused, whatever the key */
export async function onRequest({ request }) {
  return json({ error: 'read_only' }, 405);
}
