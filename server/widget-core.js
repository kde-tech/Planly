/* Planly · home-screen widget API: the parts shared by functions/api (Cloudflare) and server/sync-node.js.
   CommonJS on purpose: Node requires it directly, the Pages bundler (esbuild) imports it as well.

   A widget key is a random read-only token ("pwk." + 43 base64url chars, 256 bits) that maps to one access code.
   The server keeps only sha256(key) → code (and code → sha256(key) so a new key revokes the old one);
   the key itself is shown once to the app and lives on the phone (Scriptable Keychain).
   The "." makes it impossible to pass a widget key where an access code is expected (/api/sync rejects it).

   The holiday table and the lunar-calendar table below are copies of HOL / LUN_T in src/app.html —
   keep them in step when one changes. */
'use strict';

const KEY_RE = /^pwk\.[A-Za-z0-9_-]{43}$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 42;          // a month grid: 6 weeks
const DETAIL_DAYS = 14;       // days that carry task titles; the rest carry only counts

var HOL={"2026-01-01":"신정","2026-02-16":"설날 연휴","2026-02-17":"설날","2026-02-18":"설날 연휴","2026-03-01":"삼일절","2026-03-02":"대체공휴일","2026-05-01":"노동절","2026-05-05":"어린이날","2026-05-24":"부처님오신날","2026-05-25":"대체공휴일","2026-06-03":"지방선거","2026-06-06":"현충일","2026-07-17":"제헌절","2026-08-15":"광복절","2026-08-17":"대체공휴일","2026-09-24":"추석 연휴","2026-09-25":"추석","2026-09-26":"추석 연휴","2026-10-03":"개천절","2026-10-05":"대체공휴일","2026-10-09":"한글날","2026-12-25":"성탄절","2027-01-01":"신정","2027-02-06":"설날 연휴","2027-02-07":"설날","2027-02-08":"설날 연휴","2027-02-09":"대체공휴일","2027-03-01":"삼일절","2027-05-01":"노동절","2027-05-03":"대체공휴일","2027-05-05":"어린이날","2027-05-13":"부처님오신날","2027-06-06":"현충일","2027-07-17":"제헌절","2027-07-19":"대체공휴일","2027-08-15":"광복절","2027-08-16":"대체공휴일","2027-09-14":"추석 연휴","2027-09-15":"추석","2027-09-16":"추석 연휴","2027-10-03":"개천절","2027-10-04":"대체공휴일","2027-10-09":"한글날","2027-10-11":"대체공휴일","2027-12-25":"성탄절","2027-12-27":"대체공휴일","2028-01-01":"신정","2028-01-26":"설날 연휴","2028-01-27":"설날","2028-01-28":"설날 연휴","2028-03-01":"삼일절","2028-04-12":"국회의원선거","2028-05-01":"노동절","2028-05-02":"부처님오신날","2028-05-05":"어린이날","2028-06-06":"현충일","2028-07-17":"제헌절","2028-08-15":"광복절","2028-10-02":"추석 연휴","2028-10-03":"추석·개천절","2028-10-04":"추석 연휴","2028-10-05":"대체공휴일","2028-10-09":"한글날","2028-12-25":"성탄절","2029-01-01":"신정","2029-02-12":"설날 연휴","2029-02-13":"설날","2029-02-14":"설날 연휴","2029-03-01":"삼일절","2029-05-01":"노동절","2029-05-05":"어린이날","2029-05-07":"대체공휴일","2029-05-20":"부처님오신날","2029-05-21":"대체공휴일","2029-06-06":"현충일","2029-07-17":"제헌절","2029-08-15":"광복절","2029-09-21":"추석 연휴","2029-09-22":"추석","2029-09-23":"추석 연휴","2029-09-24":"대체공휴일","2029-10-03":"개천절","2029-10-09":"한글날","2029-12-25":"성탄절","2030-01-01":"신정","2030-02-02":"설날 연휴","2030-02-03":"설날","2030-02-04":"설날 연휴","2030-02-05":"대체공휴일","2030-03-01":"삼일절","2030-05-01":"노동절","2030-05-05":"어린이날","2030-05-06":"대체공휴일","2030-05-09":"부처님오신날","2030-06-06":"현충일","2030-07-17":"제헌절","2030-08-15":"광복절","2030-09-11":"추석 연휴","2030-09-12":"추석","2030-09-13":"추석 연휴","2030-10-03":"개천절","2030-10-09":"한글날","2030-12-25":"성탄절"};
var LUN_T='2dt5e3tp3m2yu1x27nt63l9hn2nkpn1w8ra3ctwq2hyl51nh3m34evm2ao853qwpx2t6x71z7ob3fo312njoq1q7vt378vd2gguq3wjgy2ytr924vgt3la3a2qcad1tfot3cu6s2hz1l1qbgy34gb62algm3o2ef2t6xj1z7p23fo4a2njys1t7zd378092dms33tpqr2ys6j225i33igz12qe0a1z32s3cv502hykp1nhqr34fit2808b3o2el2t6zx221d63fooi2nlb81tavd3a2bu2dtw53tpqu2ys7q24yph3ih912qd3m1w7fp3cvqd2hz621nlau31me32atee3o2ga2t74p221qq3igk22kqw51qmob378ln2dsbv3qv1p2vz3f24yuh3lay12qefm1w9wl3cvfp2jsr13wity31kty27u0d3qvv82t7l5222z63ihzm2nl7q1qdzq34fh32dsc63tpwa2ysic24t6x3l9op2qd1v1tfl33a0q32f5971ngpm31kyy281g53qwtg2w0951z98z3fo2d2kqi51qdzx34fjh2dz8q3tosy2ytut24w213lave2qdud1w8q53a0ra2f5bp1ngru34es227smd3o49x2w0ui21zme3cvbv2kqje1qe39378tl2ec7m3tp3m2ytd1250zv3ih572njjf1tisb3a0rx2f5gp1nhw234g422auxx3o3z92t6x91z8313fmie2hxh11qend379ah2gnma3tqj62ytra24ymu3ih5j2njkm1tcqd3a11x2hz9l1nloy31llf2808b3o2ej2qdsr1z87u3fn1m2krpx1qmvd378sp2dtw33tpqt2vz1p225kd3ih852qcve1tdph3a2ed2hyyy1no2d31ms52808e3o2fq2t7051z8aa3fnbm2ksdh1the2377t62axzr3qx0r2ys7u225lh3ihd52qd761w7fp3a1wl2f4gb1ktqv31l7v', LUN_T0=1900, LUN_Y={}, LUN_C={};

/* ---------- keys ---------- */
function b64url(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function newKey() {
  const a = new Uint8Array(32);
  crypto.getRandomValues(a);
  return 'pwk.' + b64url(a);
}
async function hashKey(key) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, '0')).join('');
}
/* "Authorization: Bearer <key>" → key, or '' */
function bearer(header) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(String(header || ''));
  return m && KEY_RE.test(m[1]) ? m[1] : '';
}
function looksLikeKey(header) { return /^Bearer\s/i.test(String(header || '')); }

/* ---------- dates ---------- */
function realISO(s) {
  if (!ISO_RE.test(s || '')) return false;
  const p = s.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
}
const msOf = s => { const p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
const isoOf = ms => new Date(ms).toISOString().slice(0, 10);
const addDays = (s, n) => isoOf(msOf(s) + n * 864e5);
/* from/to[/detail] → { from, to, days, dFrom, dTo } or { error }
   Task titles are sent only for DETAIL_DAYS days starting at detail (default: from);
   the other days of a longer range carry only counts (left · total) and their marks. */
function parseRange(from, to, detail) {
  if (!realISO(from) || !realISO(to)) return { error: 'bad_date' };
  const n = Math.round((msOf(to) - msOf(from)) / 864e5) + 1;
  if (n < 1) return { error: 'bad_range' };
  if (n > MAX_DAYS) return { error: 'range_too_long', max: MAX_DAYS };
  if (detail != null && detail !== '' && !realISO(detail)) return { error: 'bad_date' };
  const dFrom = detail || from;
  return { from, to, days: n, dFrom, dTo: addDays(dFrom, DETAIL_DAYS - 1) };
}

/* ---------- lunar → solar (same table and rules as the app) ---------- */
function lunYear(y) {
  if (!(y in LUN_Y)) {
    const k = y - LUN_T0; let r = null;
    if (k >= 0 && k * 5 < LUN_T.length) {
      const v = parseInt(LUN_T.substr(k * 5, 5), 36), L = (v >> 13) & 15, mo = [], n = L ? 13 : 12;
      for (let i = 0; i < n; i++) mo.push({ m: (L && i >= L) ? i : i + 1, leap: !!L && i === L, len: (v >> i) & 1 ? 30 : 29 });
      r = { ny: Date.UTC(y, 0, 1) + (v >> 17) * 864e5, mo };
    }
    LUN_Y[y] = r;
  }
  return LUN_Y[y];
}
function lunarToSolar(y, m, d) {
  const key = y + '-' + m + '-' + d;
  if (key in LUN_C) return LUN_C[key];
  const info = lunYear(y); let r = '';
  if (info) {
    let ms = info.ny;
    for (const o of info.mo) {
      if (o.m === m && !o.leap) { r = isoOf(ms + (Math.min(d, o.len) - 1) * 864e5); break; }
      ms += o.len * 864e5;
    }
  }
  return (LUN_C[key] = r);
}

/* ---------- the document → what a widget may see ---------- */
/* same rules as normalizeSpecial in the app: kind and range end may live only in the id */
function normSpecial(x) {
  const id = String(x.id || ''), due = x.kind === 'due' || id.indexOf('due-') === 0;
  const date = ISO_RE.test(x.date || '') ? x.date : '';
  let end = ISO_RE.test(x.end || '') ? x.end : '';
  const m = /^rng(\d{4})(\d{2})(\d{2})-/.exec(id);
  if (!end && m) end = m[1] + '-' + m[2] + '-' + m[3];
  if (due || end < date) end = '';
  return { date, end, name: String(x.name || '').slice(0, 80), due,
    yearly: (due || end) ? false : !!x.yearly, red: due ? false : !!x.red, lunar: (due || end) ? false : !!x.lunar };
}
function spMatch(x, iso) {
  if (!x.lunar) return x.date === iso || (x.yearly && x.date < iso && x.date.slice(5) === iso.slice(5));
  const ly0 = +x.date.slice(0, 4), lm = +x.date.slice(5, 7), ld = +x.date.slice(8, 10);
  if (!x.yearly) return lunarToSolar(ly0, lm, ld) === iso;
  const y = +iso.slice(0, 4);
  for (let ly = Math.max(ly0, y - 1); ly <= y; ly++) if (lunarToSolar(ly, lm, ld) === iso) return true;
  return false;
}
const isSched = t => !!t.date && typeof t.start === 'number';
const calDay = t => isSched(t) ? t.date : (typeof t.day === 'string' && t.day ? t.day : null);

function buildWidget(doc, range) {
  doc = doc || {};
  const tasks = Array.isArray(doc.tasks) ? doc.tasks.filter(t => t && typeof t === 'object') : [];
  const specials = (Array.isArray(doc.special) ? doc.special : []).filter(x => x && typeof x === 'object')
    .map(normSpecial).filter(x => x.date);
  const ranges = specials.filter(x => !x.due && x.end);
  const days = [];
  for (let i = 0; i < range.days; i++) {
    const iso = addDays(range.from, i);
    // tasks of the day in the app's planner order; the colour index is the position in that list
    const list = tasks.filter(t => calDay(t) === iso).sort((a, b) =>
      ((a.ord || 0) - (b.ord || 0)) || ((isSched(a) ? a.start : 1e9) - (isSched(b) ? b.start : 1e9)));
    const sp = specials.filter(x => !x.due && (x.end ? (x.date <= iso && iso <= x.end) : spMatch(x, iso)));
    const hol = HOL[iso];
    const names = sp.filter(x => x.end).concat(sp.filter(x => !x.end))
      .map(x => ({ n: x.name, c: x.red ? 'red' : 'spc', r: x.end ? 1 : 0 }))
      .concat(hol ? [{ n: hol, c: 'red', r: 0, h: 1 }] : [])
      .concat(specials.filter(x => x.due && x.date === iso).map(x => ({ n: x.name, c: 'due', r: 0 })));
    const detail = iso >= (range.dFrom || range.from) && iso <= (range.dTo || range.to);
    days.push({
      date: iso,
      color: sp.length ? (sp.some(x => x.red) ? 'red' : 'spc') : (hol ? 'red' : ''),
      names,
      left: list.filter(t => !(t.chk || t.done)).length,
      total: list.length,
      tasks: !detail ? [] : list.map((t, k) => {
        const s = isSched(t) ? Math.round(t.start) : null;
        return { t: String(t.title || '').slice(0, 200), s, e: s == null ? null : s + Math.max(0, Math.round(t.dur || 0)),
          x: !!(t.chk || t.done), k: k % 6 };
      })
    });
  }
  return {
    v: 1, from: range.from, to: range.to, days,
    ranges: ranges.filter(x => x.date <= range.to && x.end >= range.from)
      .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.end > b.end ? -1 : a.end < b.end ? 1 : 0))
      .map(x => ({ n: x.name, from: x.date, to: x.end, red: x.red })),
    ddays: (Array.isArray(doc.ddays) ? doc.ddays : [])
      .filter(x => x && x.show !== false && ISO_RE.test(x.date || ''))
      .map(x => ({ n: String(x.name || '').slice(0, 80), date: x.date }))
  };
}

/* ETag of a widget answer: the same document version and the same range give the same answer,
   so a widget that polls often gets 304 (no body) until the planner changes.
   Bump WIDGET_FMT when buildWidget's output changes for the same document. */
const WIDGET_FMT = 1;
function widgetTag(stored, range) {
  const s = stored || {};
  return '"w' + WIDGET_FMT + '-' + (s.version || 0) + '-' + (s.updatedAt || 0) + '-' + range.from + '-' + range.to + '-' + (range.dFrom || '') + '"';
}
const tagMatches = (header, tag) => String(header || '').split(',').map(x => x.trim().replace(/^W\//, '')).includes(tag);

module.exports = { KEY_RE, MAX_DAYS, DETAIL_DAYS, newKey, hashKey, bearer, looksLikeKey, parseRange, buildWidget, widgetTag, tagMatches };
