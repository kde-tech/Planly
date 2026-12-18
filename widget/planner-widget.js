// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: brown; icon-glyph: calendar-alt;

/* to do planner · 홈 화면 위젯 (Scriptable, iPhone · iPad)

   위젯 편집 → Parameter 칸에 적는 값
     day   하루 위젯 (큰 크기, 아이패드는 더 큰 크기도)   ← 비워 두면 day
     week  주간 위젯 (중간 크기, 큰 크기면 4칸씩 두 줄)
     dday  D-day 위젯 (작은 크기 · 중간 크기)

   위젯 키는 이 파일에 적지 않는다. Scriptable 앱에서 이 스크립트를 한 번 실행하면
   키를 물어보고 iPhone Keychain에 저장한다. 키는 앱 설정 → 위젯에서 만든다(읽기 전용).

   그림은 DrawContext로 그린다(볼록한 카드, 모눈, 색칠된 칸은 텍스트 쌓기로는 안 된다).
   respectScreenScale로 레티나 배율에 맞춰 그려서 흐리지 않다. */

const SERVER = 'https://todoplanner.pages.dev';
const KEY_NAME = 'planly.widgetKey';
const CACHE_FILE = 'planly-widget-cache.json';
const REFRESH_MIN = 15;
const DAYS_AHEAD = 7;          // 오늘 + 7일 = 8칸 (주간 위젯), 세 위젯이 같은 응답과 캐시를 함께 쓴다

/* ---------- 앱과 같은 색 (src/app.html의 진주빛 테마) ---------- */
const LIGHT = {
  dark: false,
  bg: [['#CFCABC', 0], ['#E0DCD2', 0.38], ['#F4F2EC', 1]],
  card: { c: ['#FDFCFA', '#F1EEE6', '#E4DFD3'], mid: 0.45, border: '#FFFFFF', under: '#CFC3AB', under2: ['#FFFFFF', 0.8],
          shadow: ['#5F5541', 0.18], hi: ['#FFFFFF', 0.9], lo: ['#8C7C60', 0.2] },
  cell: { c: ['#FBFAF7', '#EFEBE3', '#E3DED2'], mid: 0.55, border: '#FFFFFF', under: '#D2C7B0', under2: null,
          shadow: ['#5F5541', 0.13], hi: ['#FFFFFF', 0.9], lo: ['#8C7C60', 0.16] },
  pill: { c: ['#FEFDFB', '#F0ECE4', '#E2DCCF'], mid: 0.6, border: '#FFFFFF', under: '#CFC3AB', under2: null,
          shadow: ['#5F5541', 0.14], hi: ['#FFFFFF', 0.9], lo: ['#8C7C60', 0.17] },
  todayBg: '#FFFFFF', todayRing: '#BFAE8C',
  text: '#37332B', text2: '#8A8372', text3: '#A39C8B', done: '#A39C8B', dd: '#75633F',
  line: ['#A09278', 0.24], lineHi: ['#FFFFFF', 0.85], plLine: ['#A09278', 0.16], plCell: ['#A09278', 0.08],
  chkBg: '#FAF9F6', chkBd: '#C6BAA0', chkOn: '#B5A480',
  plb: ['#E0D2B1', '#CCD9C7', '#E6CCBF', '#C9D3E0', '#DBCDE0', '#E3D9B8'],
  plf: ['#574519', '#2A4D33', '#653021', '#2B4263', '#4A3158', '#564A1A'],
  sat: '#436DAD', sun: '#B44A38', spc: '#44825A', due: '#B8742A', band: '#D4DCD0', bandRed: '#E9D6CE',
  chip: ['#8C7C60', 0.10], segHi: ['#FFFFFF', 0.55]
};
const DARK = {
  dark: true,
  bg: [['#1E1C18', 0], ['#191814', 0.5], ['#141310', 1]],
  card: { c: ['#35322C', '#2B2924', '#23211D'], mid: 0.45, border: '#4A4437', under: '#0E0D0B', under2: ['#FFFFFF', 0.04],
          shadow: ['#000000', 0.45], hi: ['#FFFFFF', 0.10], lo: ['#000000', 0.35] },
  cell: { c: ['#33302A', '#2B2924', '#24221E'], mid: 0.55, border: '#4A4437', under: '#0E0D0B', under2: null,
          shadow: ['#000000', 0.35], hi: ['#FFFFFF', 0.10], lo: ['#000000', 0.32] },
  pill: { c: ['#3A372F', '#2E2B26', '#25231F'], mid: 0.6, border: '#4A4437', under: '#0E0D0B', under2: null,
          shadow: ['#000000', 0.35], hi: ['#FFFFFF', 0.10], lo: ['#000000', 0.32] },
  todayBg: '#3B3831', todayRing: '#9C8B68',
  text: '#F2EEE6', text2: '#A39C8B', text3: '#7F786A', done: '#7F786A', dd: '#E2CB94',
  line: ['#4A4437', 1], lineHi: ['#FFFFFF', 0.04], plLine: ['#A09278', 0.14], plCell: ['#A09278', 0.07],
  chkBg: '#23211D', chkBd: '#6E6553', chkOn: '#B5A480',
  plb: ['#4A4130', '#34443A', '#4E3A33', '#333E4D', '#43384B', '#4A4533'],
  plf: ['#EADDBC', '#CFE2CB', '#EFD2C5', '#CCD9EB', '#E2D2E9', '#E9DFBC'],
  sat: '#7FA2DA', sun: '#E07A66', spc: '#74B98A', due: '#E0A45C', band: '#3B493A', bandRed: '#533B33',
  chip: ['#FFFFFF', 0.07], segHi: ['#FFFFFF', 0.10]
};

/* ---------- 날짜 (아이폰의 현재 날짜 기준) ---------- */
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const pad2 = n => String(n).padStart(2, '0');
const isoOf = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const partsOf = s => s.split('-').map(Number);
const fromISO = s => { const p = partsOf(s); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (s, n) => { const d = fromISO(s); d.setDate(d.getDate() + n); return isoOf(d); };
const dayDiff = (a, b) => { const p = partsOf(a), q = partsOf(b); return Math.round((Date.UTC(q[0], q[1] - 1, q[2]) - Date.UTC(p[0], p[1] - 1, p[2])) / 864e5); };
const ddLabel = n => n > 0 ? 'D-' + n : (n === 0 ? 'D-DAY' : 'D+' + (-n));
const clock = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + pad2(m % 60); };

/* ---------- 위젯 크기 (포인트). WidgetKit은 크기를 알려 주지 않아서 화면 크기로 고른다 ---------- */
const SIZES = {
  // iPhone: [small, medium 폭, large 높이]
  '440x956': [170, 364, 382], '430x932': [170, 364, 382], '428x926': [170, 364, 382], '414x896': [169, 360, 379],
  '414x736': [159, 348, 357], '402x874': [162, 344, 362], '393x852': [158, 338, 354], '390x844': [158, 338, 354],
  '375x812': [155, 329, 345], '360x780': [155, 329, 345], '375x667': [148, 321, 324], '320x568': [141, 292, 311],
  // iPad: [small, medium 폭, large 높이, extraLarge 폭]
  '1032x1376': [170, 379, 379, 795], '1024x1366': [170, 379, 379, 795], '834x1210': [155, 342, 342, 715],
  '834x1194': [155, 342, 342, 715], '820x1180': [155, 342, 342, 715], '834x1112': [150, 327, 327, 682],
  '810x1080': [146, 320, 320, 669], '768x1024': [141, 305, 305, 634], '744x1133': [141, 305, 305, 634]
};
function widgetSize(fam) {
  const s = Device.screenSize(), a = Math.round(Math.min(s.width, s.height)), b = Math.round(Math.max(s.width, s.height));
  let t = SIZES[a + 'x' + b];
  if (!t) {
    if (b >= 1000) t = [155, 342, 342, 715];
    else { const k = a / 390; t = [158 * k, 338 * k, 354 * k].map(Math.round); }
  }
  const xl = t[3] || t[1] * 2 + (t[1] - t[0] * 2);
  if (fam === 'small') return { w: t[0], h: t[0] };
  if (fam === 'medium') return { w: t[1], h: t[0] };
  if (fam === 'extraLarge') return { w: xl, h: t[2] };
  return { w: t[1], h: t[2] };
}

/* ---------- 그리기 도구 ---------- */
function C(c) { return Array.isArray(c) ? new Color(c[0], c[1]) : new Color(c); }
function hexMix(a, b, t) {
  const p = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function F(size, w) {
  return w === 'b' ? Font.boldSystemFont(size) : w === 's' ? Font.semiboldSystemFont(size)
       : w === 'm' ? Font.mediumSystemFont(size) : Font.systemFont(size);
}
/* DrawContext에는 글자 폭을 재는 기능이 없어서, 넘치지 않도록 조금 넉넉하게 어림한다 */
function cw(ch) {
  const c = ch.codePointAt(0);
  if ((c >= 0x1100 && c <= 0x11FF) || (c >= 0x2E80 && c <= 0xA4CF) || (c >= 0xAC00 && c <= 0xD7A3) ||
      (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFF00 && c <= 0xFF60) || (c >= 0x3130 && c <= 0x318F)) return 1.0;
  if (c >= 0x1F000) return 1.25;
  if (c >= 48 && c <= 57) return 0.62;
  if (c === 32) return 0.3;
  if (c >= 65 && c <= 90) return 'MW'.includes(ch) ? 0.92 : (ch === 'I' ? 0.3 : 0.7);
  if (c >= 97 && c <= 122) return 'mw'.includes(ch) ? 0.88 : ('ijl'.includes(ch) ? 0.28 : ('frt'.includes(ch) ? 0.42 : 0.58));
  if ('.,:;!|\''.includes(ch)) return 0.32;
  if ('()[]-~'.includes(ch)) return 0.42;
  if (c > 0x2000) return 1.0;
  return 0.62;
}
function tw(s, size, w) {
  let t = 0;
  for (const ch of String(s)) t += cw(ch);
  return t * size * (w === 'b' ? 1.07 : w === 's' ? 1.05 : w === 'm' ? 1.02 : 1);
}
function fit(s, size, maxW, w) {
  s = String(s || '');
  if (tw(s, size, w) <= maxW) return s;
  const a = Array.from(s);
  while (a.length && tw(a.join('') + '…', size, w) > maxW) a.pop();
  return a.length ? a.join('').replace(/\s+$/, '') + '…' : '';
}

function mk(W, H) {
  const ctx = new DrawContext();
  ctx.size = new Size(W, H);
  ctx.respectScreenScale = true;     // 레티나: 화면 배율(2x·3x)로 그린다
  ctx.opaque = false;
  return ctx;
}
/* 모서리마다 반지름이 다른 둥근 사각형 */
function rrPath(x, y, w, h, tl, tr, br, bl) {
  const p = new Path(), P = (a, b) => new Point(a, b);
  p.move(P(x + tl, y));
  p.addLine(P(x + w - tr, y));
  if (tr) p.addQuadCurve(P(x + w, y + tr), P(x + w, y));
  p.addLine(P(x + w, y + h - br));
  if (br) p.addQuadCurve(P(x + w - br, y + h), P(x + w, y + h));
  p.addLine(P(x + bl, y + h));
  if (bl) p.addQuadCurve(P(x, y + h - bl), P(x, y + h));
  p.addLine(P(x, y + tl));
  if (tl) p.addQuadCurve(P(x + tl, y), P(x, y));
  p.closeSubpath();
  return p;
}
function fillRR(ctx, x, y, w, h, r, color, r4) {
  if (w <= 0 || h <= 0) return;
  r = Math.min(r, w / 2, h / 2);
  ctx.setFillColor(C(color));
  if (r4) ctx.addPath(rrPath(x, y, w, h, r4[0], r4[1], r4[2], r4[3]));
  else { const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r); ctx.addPath(p); }
  ctx.fillPath();
}
function strokeRR(ctx, x, y, w, h, r, color, lw) {
  r = Math.min(r, w / 2, h / 2);
  const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r);
  ctx.setStrokeColor(C(color)); ctx.setLineWidth(lw); ctx.addPath(p); ctx.strokePath();
}
function hline(ctx, x0, x1, y, color, lw) {
  const p = new Path(); p.move(new Point(x0, y)); p.addLine(new Point(x1, y));
  ctx.setStrokeColor(C(color)); ctx.setLineWidth(lw || 1); ctx.addPath(p); ctx.strokePath();
}
function vline(ctx, x, y0, y1, color, lw) {
  const p = new Path(); p.move(new Point(x, y0)); p.addLine(new Point(x, y1));
  ctx.setStrokeColor(C(color)); ctx.setLineWidth(lw || 1); ctx.addPath(p); ctx.strokePath();
}
/* 글자: y는 줄의 위쪽. align l | c | r */
function text(ctx, s, x, y, w, size, color, o) {
  o = o || {};
  const str = o.nofit ? String(s) : fit(s, size, w, o.w);
  if (!str) return 0;
  ctx.setFont(F(size, o.w));
  ctx.setTextColor(C(color));
  if (o.align === 'c') ctx.setTextAlignedCenter(); else if (o.align === 'r') ctx.setTextAlignedRight(); else ctx.setTextAlignedLeft();
  ctx.drawTextInRect(str, new Rect(x, y, w + 2, size * 1.25));
  const width = Math.min(w, tw(str, size, o.w));
  if (o.strike) {
    const x0 = o.align === 'r' ? x + w - width : o.align === 'c' ? x + (w - width) / 2 : x;
    hline(ctx, x0, x0 + width, y + size * 0.66, color, Math.max(0.8, size / 13));
  }
  return width;
}
const textMid = (ctx, s, x, cy, w, size, color, o) => text(ctx, s, x, cy - size * 0.62, w, size, color, o);

/* 배경: #CFCABC → #E0DCD2 → #F4F2EC 세로 그라데이션 (DrawContext에 그라데이션이 없어 1pt 띠로 칠한다) */
function background(ctx, T, W, H) {
  const st = T.bg;
  for (let y = 0; y < H; y += 1) {
    const t = y / Math.max(1, H - 1);
    let i = 0; while (i < st.length - 2 && t > st[i + 1][1]) i++;
    const a = st[i], b = st[i + 1], k = (t - a[1]) / (b[1] - a[1]);
    ctx.setFillColor(new Color(hexMix(a[0], b[0], Math.max(0, Math.min(1, k)))));
    ctx.fillRect(new Rect(0, y, W, 1.6));
  }
}
/* 볼록한 유리 카드: 그림자 · 흰 띠 · 샴페인빛 아랫선 · 흰 테두리 · 왼쪽 위가 밝은 둥근 그라데이션 · 안쪽 빛과 그늘 */
function convex(ctx, T, kind, x, y, w, h, r, o) {
  o = o || {};
  const S = T[kind], u = o.u || 1;
  r = Math.min(r, w / 2, h / 2);
  // 아래로 번지는 그림자
  const sh = S.shadow, n = 5;
  for (let k = n; k >= 1; k--) {
    const g = k * (kind === 'card' ? 1.6 : 1.0) * u;
    fillRR(ctx, x - g * 0.4, y + g * 1.1, w + g * 0.8, h + g * 0.4, r + g * 0.4, [sh[0], sh[1] / (n + 1)]);
  }
  if (o.today) {
    fillRR(ctx, x, y, w, h, r, T.todayBg);
    strokeRR(ctx, x - 0.75, y - 0.75, w + 1.5, h + 1.5, r + 0.75, T.todayRing, 1.5);
    return;
  }
  if (S.under2) fillRR(ctx, x + 2, y + 3, w, h, r, S.under2);
  fillRR(ctx, x + 1, y + 1.5, w, h, r, S.under);
  fillRR(ctx, x, y, w, h, r, S.border);
  // 안쪽 면 (테두리 1pt 안)
  const ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2, ir = Math.max(0, r - 1);
  fillRR(ctx, ix, iy, iw, ih, ir, S.c[2]);
  const steps = kind === 'card' ? 34 : 18, fx = ix + iw * 0.18;
  for (let s = 1; s <= steps; s++) {
    const t = 1 - s / (steps + 1);                     // 1(바깥) → 0(왼쪽 위 초점)
    const L = Math.max(ix, fx - 1.2 * t * iw), R = Math.min(ix + iw, fx + 1.2 * t * iw), B = Math.min(iy + ih, iy + 0.9 * t * ih);
    const lw = R - L, lh = B - iy;
    if (lw < 1 || lh < 1) break;
    const color = t > S.mid ? hexMix(S.c[1], S.c[2], (t - S.mid) / (1 - S.mid)) : hexMix(S.c[0], S.c[1], t / S.mid);
    let tl = L - ix < ir ? ir : 0, tr = ix + iw - R < ir ? ir : 0;
    const big = Math.min(lw / 2, lh);
    let bl = B >= iy + ih - 0.5 ? ir : big, br = bl;
    tl = Math.min(tl, lh / 2, lw / 2); tr = Math.min(tr, lh / 2, lw / 2);
    bl = Math.min(bl, lh - tl, lw / 2); br = Math.min(br, lh - tr, lw / 2);
    fillRR(ctx, L, iy, lw, lh, 0, color, [tl, tr, Math.max(0, br), Math.max(0, bl)]);
  }
  // 안쪽 빛: 테두리 바로 안쪽을 한 바퀴 은은하게 (왼쪽 위가 밝은 면과 함께 볼록해 보인다)
  strokeRR(ctx, ix + 0.9, iy + 0.9, iw - 1.8, ih - 1.8, Math.max(0, ir - 0.9), [S.hi[0], S.hi[1] * 0.55], 1.2);
}
function check(ctx, T, cx, cy, d, on) {
  const r = new Rect(cx - d / 2, cy - d / 2, d, d);
  ctx.setFillColor(C(on ? T.chkOn : T.chkBg)); ctx.fillEllipse(r);
  ctx.setStrokeColor(C(on ? T.chkOn : T.chkBd)); ctx.setLineWidth(Math.max(1, d / 11));
  ctx.strokeEllipse(new Rect(cx - d / 2 + 0.6, cy - d / 2 + 0.6, d - 1.2, d - 1.2));
  if (!on) return;
  const p = new Path(), k = d / 24;
  p.move(new Point(cx - 6 * k, cy + 0.5 * k)); p.addLine(new Point(cx - 2 * k, cy + 4.5 * k)); p.addLine(new Point(cx + 6.5 * k, cy - 4.5 * k));
  ctx.setStrokeColor(new Color('#FFFFFF')); ctx.setLineWidth(Math.max(1.2, 2.6 * k)); ctx.addPath(p); ctx.strokePath();
}
/* 둥근 D-day 칩 */
function ddChip(ctx, T, x, y, w, h, label, n, size, u) {
  convex(ctx, T, 'pill', x, y, w, h, h / 2, { u: u * 0.6, today: n === 0 });
  text(ctx, label, x + h * 0.45, y + (h - size * 1.2) / 2, w - h * 0.9, size, T.dd, { w: 's', align: 'c' });
}
function sortedDdays(data, today) {
  return (data.ddays || []).map(x => ({ n: x.n, date: x.date, d: dayDiff(today, x.date) }))
    .sort((a, b) => (Math.abs(a.d) - Math.abs(b.d)) || (b.d - a.d));
}
function dayOf(data, iso) {
  return (data.days || []).find(d => d.date === iso) || { date: iso, color: '', names: [], tasks: [] };
}

/* ================= day: 하루 위젯 ================= */
function drawDay(ctx, T, W, H, data, today, fam) {
  const u = Math.max(0.8, Math.min(W / 338, H / 354, 1.25)), pad = Math.round(12 * u), gap = Math.round(9 * u);
  const day = dayOf(data, today), dt = fromISO(today);
  const small = fam === 'small';
  // 머리: 날짜 · D-day 칩, 그 아래 특별한 날 이름
  const dateStr = small ? (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + WD[dt.getDay()] + '요일'
                        : dt.getFullYear() + '년 ' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + WD[dt.getDay()] + '요일';
  const dSize = (small ? 13 : 16) * u, rowH = 23 * u;
  let y = pad;
  const dateW = text(ctx, dateStr, pad + 2, y + (rowH - dSize * 1.2) / 2, W - pad * 2, dSize, T.text, { w: 's' });
  if (!small) {
    const cs = 10.5 * u, ch = 21 * u, dd = sortedDdays(data, today);
    let cx = pad + 2 + dateW + 9 * u, cy = y + (rowH - ch) / 2, placed = 0, lines = 1;
    for (const x of dd) {
      const label = x.n + ' ' + ddLabel(x.d), w = Math.min(tw(label, cs, 's') + ch * 0.95, W - pad * 2);
      if (cx + w > W - pad) {
        if (placed || lines > 1 || fam !== 'extraLarge' && fam !== 'large') break;
        cx = pad; cy += rowH + 3 * u; lines++;
        if (cx + w > W - pad) break;
      }
      ddChip(ctx, T, cx, cy, w, ch, label, x.d, cs, u);
      cx += w + 6 * u; placed++;
    }
    y += rowH * lines + (lines - 1) * 3 * u;
    const names = day.names || [];
    if (names.length) {
      const ns = 10.5 * u; let nx = pad + 3;
      y += 3 * u;
      for (const o of names) {
        const label = o.r ? o.n : o.n, color = o.c === 'red' ? T.sun : o.c === 'spc' ? T.spc : T.due;
        if (nx > W - pad - 20 * u) break;
        const w = text(ctx, label, nx, y, W - pad - nx, ns, color, { w: 's' });
        nx += w + 10 * u;
      }
      y += ns * 1.3;
    }
  } else y += rowH;
  y += 7 * u;

  const top = y, bottom = H - pad - 2 * u, ch = bottom - top;
  const ttW = small ? 0 : Math.round(Math.min(Math.max((W - pad * 2 - gap) * 0.38, 118 * u), 320 * u));
  const tkW = W - pad * 2 - (small ? 0 : gap + ttW);
  const R = Math.round(24 * u);
  convex(ctx, T, 'card', pad, top, tkW, ch, R, { u });
  if (!small) convex(ctx, T, 'card', pad + tkW + gap, top, ttW, ch, R, { u });

  const hs = 10 * u, hh = 22 * u, ip = 11 * u;
  const header = (x, w, label, align) => {
    text(ctx, label, x + ip, top + 4 * u + (hh - hs * 1.2) / 2, w - ip * 2, hs, T.text2, { w: 's', align, nofit: true });
    hline(ctx, x + ip, x + w - ip, top + 4 * u + hh, T.line, 1);
    hline(ctx, x + ip, x + w - ip, top + 4 * u + hh + 1, T.lineHi, 1);
  };
  header(pad, tkW, 'TASKS', 'l');
  if (!small) header(pad + tkW + gap, ttW, 'TIME TABLE', 'r');
  const bTop = top + 4 * u + hh + 1, bBot = top + ch - 9 * u, bH = bBot - bTop;

  // ----- TASKS: 줄 · 점 · 내용 · 시간 · 둥근 체크
  const tasks = day.tasks || [];
  const N = Math.max(3, Math.floor(bH / (22 * u))), lh = bH / N;
  const show = tasks.length > N ? tasks.slice(0, N - 1) : tasks.slice();
  const x0 = pad + ip, x1 = pad + tkW - ip;
  const fs = Math.min(12.5 * u, lh * 0.56), ts = Math.min(9 * u, lh * 0.44), cd = Math.min(14 * u, lh * 0.64);
  for (let i = 0; i < N; i++) {
    const ly = bTop + i * lh, cy = ly + lh / 2;
    if (i < N - 1) { hline(ctx, x0, x1, ly + lh, T.line, 1); hline(ctx, x0, x1, ly + lh + 1, T.lineHi, 1); }
    const t = show[i];
    if (!t) {
      if (i === N - 1 && tasks.length > N) textMid(ctx, '+' + (tasks.length - (N - 1)) + '개', x0 + 12 * u, cy, x1 - x0, fs * 0.95, T.text2, { w: 'm' });
      continue;
    }
    const timed = t.s != null, done = !!t.x, k = t.k % 6;
    if (timed) {
      const dr = 6.5 * u;
      ctx.setFillColor(done ? new Color(T.dark ? T.plf[k] : T.plb[k], 0.45) : C(T.dark ? T.plf[k] : T.plb[k]));
      ctx.fillEllipse(new Rect(x0 + 1, cy - dr / 2, dr, dr));
      if (!T.dark) { ctx.setStrokeColor(C(T.line)); ctx.setLineWidth(0.8); ctx.strokeEllipse(new Rect(x0 + 1, cy - dr / 2, dr, dr)); }
    }
    let right = x1 - cd - 1;
    check(ctx, T, x1 - cd / 2 - 0.5, cy, cd, done);
    if (timed) {
      const lab = clock(t.s) + '~' + clock(t.e), w = tw(lab, ts) + 2;
      textMid(ctx, lab, right - w - 4 * u, cy, w, ts, done ? T.text3 : T.text2, { align: 'r', nofit: true });
      right -= w + 7 * u;
    }
    const tx = x0 + 12 * u;
    textMid(ctx, t.t || '제목 없음', tx, cy, right - tx, fs, done ? T.done : T.text, { strike: done });
  }
  if (small) return;

  // ----- TIME TABLE: 한 시간 = 한 줄, 10분 = 한 칸
  const FROM = 6 * 60;
  const plStart = s => s < FROM ? s + 1440 : s;
  let TO = 24 * 60;
  tasks.forEach(t => { if (t.s != null) TO = Math.max(TO, Math.min(30 * 60, Math.ceil((plStart(t.s) + (t.e - t.s)) / 60) * 60)); });
  const rows = (TO - FROM) / 60, tx0 = pad + tkW + gap + ip - 2 * u, tx1 = pad + tkW + gap + ttW - ip + 2 * u;
  const hrW = 17 * u, gx = tx0 + hrW, gw = tx1 - gx, rh = bH / rows;
  const hrs = Math.min(9.5 * u, rh * 0.66);
  for (let r = 0; r < rows; r++) {
    const ry = bTop + r * rh;
    textMid(ctx, String(((FROM / 60 + r) % 12) || 12), tx0, ry + rh / 2, hrW - 1, hrs, T.text2, { w: 'm', align: 'c', nofit: true });
    if (r < rows - 1) hline(ctx, tx0, tx1, ry + rh, T.plLine, 1);
    for (let c = 1; c < 6; c++) vline(ctx, gx + gw * c / 6, ry + 1, ry + rh - 1, T.plCell, 1);
  }
  vline(ctx, gx, bTop, bTop + bH, T.plLine, 1);
  // 칠할 칸: 앱과 같이 10분 단위로 넓히고, 겹치면 칸을 나눠 쓴다
  const segs = {};
  tasks.forEach(t => {
    if (t.s == null) return;
    let s = plStart(t.s), e = s + (t.e - t.s);
    s = Math.max(FROM, Math.floor(s / 10) * 10); e = Math.min(TO, Math.ceil(e / 10) * 10);
    let first = true, last = null;
    for (let row = Math.floor((s - FROM) / 60); row < rows && FROM + row * 60 < e; row++) {
      const a = Math.max(s, FROM + row * 60) - FROM - row * 60, b = Math.min(e, FROM + row * 60 + 60) - FROM - row * 60;
      if (b > a) { last = { a, b, k: t.k % 6, n: t.t, x: !!t.x, first }; (segs[row] = segs[row] || []).push(last); }
      first = false;
    }
    if (last) last.last = true;
  });
  const sgs = Math.min(8.5 * u, rh * 0.6);
  for (let row = 0; row < rows; row++) {
    const sg = (segs[row] || []).sort((p, q) => p.a - q.a || q.b - p.b), lanes = [];
    sg.forEach(s => { let L = 0; while (lanes[L] != null && lanes[L] > s.a) L++; lanes[L] = s.b; s.l = L; });
    const n = lanes.length || 1, ry = bTop + row * rh;
    sg.forEach(s => {
      const x = gx + gw * s.a / 60 + 1.2, w = gw * (s.b - s.a) / 60 - 2.4;
      const yy = ry + rh * s.l / n + (s.first ? 1.5 : 0), hh2 = rh / n - (s.first ? 1.5 : 0) + (s.last ? -1.5 : 0.6);
      const rad = Math.min(5 * u, w / 2, hh2 / 2);
      fillRR(ctx, x, yy, w, hh2, 0, s.x ? [T.plb[s.k], 0.45] : T.plb[s.k], [s.first ? rad : 0, s.first ? rad : 0, s.last ? rad : 0, s.last ? rad : 0]);
      if (s.first && !s.x) hline(ctx, x + rad, x + w - rad, yy + 0.8, T.segHi, 0.9);
      if (s.first && w > 12 * u) textMid(ctx, s.n || '', x + 3 * u, yy + hh2 / 2 + (s.last ? 0 : 0), w - 5 * u, sgs, s.x ? [T.plf[s.k], 0.5] : T.plf[s.k], { w: 'm' });
    });
  }
}

/* ================= week: 주간 위젯 ================= */
function drawWeek(ctx, T, W, H, data, today, fam) {
  const layout = fam === 'large' ? [4, 2, true] : fam === 'small' ? [2, 2, false] : fam === 'extraLarge' ? [8, 1, true] : [8, 1, false];
  const cols = layout[0], rows = layout[1], titles = layout[2];
  const u = Math.max(0.8, Math.min(H / (rows === 2 ? 354 : 158), 1.3)) * (fam === 'small' ? 0.95 : 1);
  const pad = Math.round(10 * u), g = Math.round((cols === 8 ? 4 : 7) * u);
  const cw0 = (W - pad * 2 - g * (cols - 1)) / cols, ch0 = (H - pad * 2 - g * (rows - 1)) / rows;
  const n = cols * rows, dates = [];
  for (let i = 0; i < n; i++) dates.push(addDays(today, i));
  const R = Math.min(15 * u, cw0 / 3), cp = (cols === 8 && !titles ? 3 : 5) * u;
  const wdS = 8.5 * u, numS = (titles ? 15 : 13.5) * u, nmS = (titles ? 9.5 : 8.2) * u, nmH = nmS * 1.3, bandH = (titles ? 13 : 11) * u;
  const ranges = data.ranges || [];

  for (let r = 0; r < rows; r++) {
    const rowDates = dates.slice(r * cols, r * cols + cols), y = pad + r * (ch0 + g);
    const rs = rowDates[0], re = rowDates[rowDates.length - 1];
    // 이 줄에 걸친 기간: 줄마다 같은 높이(차선)에 띠를 놓는다
    const lanes = [], laneOf = new Map();
    ranges.filter(x => x.from <= re && x.to >= rs)
      .sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : (a.to > b.to ? -1 : a.to < b.to ? 1 : 0))
      .forEach(x => { let L = 0; while (lanes[L] && lanes[L] >= x.from) L++; lanes[L] = x.to; laneOf.set(x, L); });
    const bandTop = y + cp + wdS * 1.25 + numS * 1.2 + 1 * u;
    rowDates.forEach((iso, c) => {
      const x = pad + c * (cw0 + g), d = fromISO(iso), wd = d.getDay(), day = dayOf(data, iso);
      convex(ctx, T, 'cell', x, y, cw0, ch0, R, { u: u * 0.8, today: iso === today });
      const inner = cw0 - cp * 2;
      // 요일, 날짜 숫자
      const wdColor = wd === 0 ? T.sun : wd === 6 ? T.sat : T.text2;
      text(ctx, WD[wd], x + cp, y + cp, inner, wdS, wdColor, { w: 'm', align: cols === 8 ? 'c' : 'l' });
      const numColor = day.color === 'spc' ? T.spc : day.color === 'red' ? T.sun : wd === 0 ? T.sun : wd === 6 ? T.sat : T.text;
      text(ctx, String(d.getDate()), x + cp, y + cp + wdS * 1.25, inner, numS, numColor, { w: 's', align: cols === 8 ? 'c' : 'l' });
      // 이름: 특별한 날 → 공휴일 → 마감일 (기간은 띠로)
      let ny = bandTop + lanes.length * (bandH + 1.5 * u) + (lanes.length ? 2 * u : 1 * u);
      const bottom = y + ch0 - cp;
      const names = (day.names || []).filter(o => !o.r);
      const tasks = day.tasks || [], left = tasks.filter(t => !t.x).length;
      const reserve = titles ? 0 : (left || tasks.length ? nmH : 0);
      for (let i = 0; i < names.length; i++) {
        if (ny + nmH > bottom - reserve + 0.5) break;
        const o = names[i], color = o.c === 'red' ? T.sun : o.c === 'spc' ? T.spc : T.due;
        text(ctx, o.n, x + cp, ny, inner, nmS, color, { w: 's', align: cols === 8 ? 'c' : 'l' });
        ny += nmH;
      }
      if (titles) {
        // 할 일 제목 2~3개: 남은 일 먼저, 시간 있는 일은 시간 순
        const list = tasks.map((t, i) => ({ t, i })).sort((a, b) => (a.t.x - b.t.x) ||
          ((a.t.s != null) !== (b.t.s != null) ? (a.t.s != null ? -1 : 1) : ((a.t.s || 0) - (b.t.s || 0)) || (a.i - b.i))).map(o => o.t);
        const ts = 9.5 * u, th = ts * 1.45;
        const room = Math.max(0, Math.floor((bottom - ny) / (th + 1.5 * u)));
        let cap = Math.min(3, room);
        if (list.length > cap && cap > 0) cap = Math.min(cap, room - 1 >= 2 ? Math.min(3, room - 1) : cap - 1);
        for (let i = 0; i < Math.min(cap, list.length); i++) {
          const t = list[i];
          fillRR(ctx, x + cp - 1, ny, inner + 2, th, 3 * u, T.chip);
          text(ctx, t.t || '제목 없음', x + cp + 2 * u, ny + (th - ts * 1.2) / 2, inner - 4 * u, ts, t.x ? T.done : T.text, { strike: t.x });
          ny += th + 1.5 * u;
        }
        if (list.length > cap && ny + ts * 1.3 <= bottom + 1) text(ctx, '+' + (list.length - Math.max(0, cap)) + '개', x + cp + 2 * u, ny, inner, ts * 0.95, T.text2, { w: 'm' });
      } else if (tasks.length) {
        const lab = left ? '할 일 ' + left : '✓ 완료';
        text(ctx, lab, x + cp, bottom - nmH + 1 * u, inner, nmS * 0.98, left ? T.text2 : T.text3, { w: 'm', align: cols === 8 ? 'c' : 'l' });
      }
    });
    // 기간 띠: 칸 사이 틈을 건너 이어지고, 시작과 끝만 둥글다
    ranges.forEach(x => {
      if (!laneOf.has(x)) return;
      const ci = rowDates.indexOf(x.from < rs ? rs : x.from), cj = rowDates.indexOf(x.to > re ? re : x.to);
      if (ci < 0 || cj < 0) return;
      const st = x.from >= rs, en = x.to <= re, by = bandTop + laneOf.get(x) * (bandH + 1.5 * u);
      const bx0 = pad + ci * (cw0 + g) + (st ? cp - 1 * u : -g / 2 + (ci === 0 ? g / 2 + 1 : 0));
      const bx1 = pad + cj * (cw0 + g) + cw0 - (en ? cp - 1 * u : -g / 2 + (cj === cols - 1 ? g / 2 + 1 : 0));
      const rad = bandH / 2;
      fillRR(ctx, bx0, by, bx1 - bx0, bandH, 0, x.red ? T.bandRed : T.band, [st ? rad : 0, en ? rad : 0, en ? rad : 0, st ? rad : 0]);
      text(ctx, x.n, bx0 + (st ? 4 : 3) * u, by + (bandH - nmS * 1.2) / 2 + 0.3, bx1 - bx0 - 7 * u, nmS * 0.98, x.red ? T.sun : T.spc, { w: 's' });
    });
  }
}

/* ================= dday: D-day 위젯 ================= */
function drawDday(ctx, T, W, H, data, today, fam) {
  const u = Math.max(0.8, Math.min(H / (fam === 'large' || fam === 'extraLarge' ? 354 : 158), 1.3));
  const pad = Math.round(11 * u), g = Math.round(7 * u);
  const list = sortedDdays(data, today);
  if (!list.length) {
    convex(ctx, T, 'card', pad, pad, W - pad * 2, H - pad * 2, 22 * u, { u });
    text(ctx, 'D-day', pad + 14 * u, pad + 12 * u, W - pad * 2 - 28 * u, 11 * u, T.text2, { w: 's' });
    textMid(ctx, '표시할 D-day가 없어요', pad + 10 * u, H / 2 + 4 * u, W - pad * 2 - 20 * u, 12 * u, T.text3, { align: 'c', w: 'm' });
    return;
  }
  // 칸 나누기: [큰 카드 x,y,w,h] + 칩 칸들
  let hero, chips = [], cols, rws;
  if (fam === 'small') {
    const hh = Math.round((H - pad * 2 - g) * 0.58);
    hero = [pad, pad, W - pad * 2, hh]; cols = 2; rws = 1;
    chips = grid(pad, pad + hh + g, W - pad * 2, H - pad * 2 - hh - g, cols, rws, g * 0.8);
  } else if (fam === 'medium') {
    const hw = Math.round((W - pad * 2 - g) * 0.36);
    hero = [pad, pad, hw, H - pad * 2]; cols = 3; rws = 2;
    chips = grid(pad + hw + g, pad, W - pad * 2 - hw - g, H - pad * 2, cols, rws, g * 0.8);
  } else {
    const hh = Math.round((H - pad * 2) * 0.34);
    cols = fam === 'extraLarge' ? 4 : 2; rws = fam === 'extraLarge' ? 3 : 4;
    hero = [pad, pad, W - pad * 2, hh];
    chips = grid(pad, pad + hh + g + 2 * u, W - pad * 2, H - pad * 2 - hh - g - 2 * u, cols, rws, g * 0.8);
  }
  function grid(x, y, w, h, c, r, gg) {
    const out = [], cw = (w - gg * (c - 1)) / c, chh = Math.min((h - gg * (r - 1)) / r, 54 * u);
    const oy = y + (h - (chh * r + gg * (r - 1))) / 2;
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) out.push([x + i * (cw + gg), oy + j * (chh + gg), cw, chh]);
    return out;
  }
  // 가장 가까운 D-day: 크게
  const h0 = list[0], [hx, hy, hw, hh] = hero;
  convex(ctx, T, 'card', hx, hy, hw, hh, Math.min(22 * u, hh / 2.4), { u, today: h0.d === 0 });
  const big = Math.min(hh * 0.42, hw * 0.3, 40 * u), lab = ddLabel(h0.d);
  const bs = Math.min(big, (hw - 22 * u) / Math.max(3, tw(lab, 1, 'b')));
  const dd0 = fromISO(h0.date), sub = (dd0.getMonth() + 1) + '월 ' + dd0.getDate() + '일 (' + WD[dd0.getDay()] + ')';
  const ns = Math.min(13.5 * u, hh * 0.15), ss = Math.min(10 * u, hh * 0.12);
  const block = ns * 1.3 + ss * 1.35 + bs * 1.15, by = hy + (hh - block) / 2;
  text(ctx, h0.n, hx + 12 * u, by, hw - 24 * u, ns, T.text, { w: 's' });
  text(ctx, sub, hx + 12 * u, by + ns * 1.3, hw - 24 * u, ss, T.text2, { w: 'm' });
  text(ctx, lab, hx + 11 * u, by + ns * 1.3 + ss * 1.35, hw - 22 * u, bs, T.dd, { w: 'b', nofit: true });
  // 나머지: 둥근 칩 (이름 · D-24)
  list.slice(1, 1 + chips.length).forEach((x, i) => {
    const [cx, cy, cw, chh] = chips[i], r = Math.min(chh / 2, 18 * u);
    convex(ctx, T, 'pill', cx, cy, cw, chh, r, { u: u * 0.7, today: x.d === 0 });
    const a = Math.min(9.5 * u, chh * 0.24), b = Math.min(13.5 * u, chh * 0.32), blk = a * 1.25 + b * 1.15, ty = cy + (chh - blk) / 2;
    const ip = Math.max(r * 0.55, 7 * u);
    text(ctx, x.n, cx + ip, ty, cw - ip * 2, a, T.text2, { w: 'm', align: 'c' });
    text(ctx, ddLabel(x.d), cx + ip, ty + a * 1.25, cw - ip * 2, b, T.dd, { w: 's', align: 'c' });
  });
}

/* ---------- 안내 문구 (키 없음 · 연결 안 됨) ---------- */
function drawMessage(ctx, T, W, H, title, msg) {
  const u = Math.max(0.8, Math.min(H / 158, W / 158, 1.3)), pad = Math.round(11 * u);
  convex(ctx, T, 'card', pad, pad, W - pad * 2, H - pad * 2, 22 * u, { u });
  text(ctx, title, pad + 14 * u, pad + 13 * u, W - pad * 2 - 28 * u, 12 * u, T.text, { w: 's' });
  ctx.setFont(F(11 * u)); ctx.setTextColor(C(T.text2)); ctx.setTextAlignedLeft();
  ctx.drawTextInRect(msg, new Rect(pad + 14 * u, pad + 33 * u, W - pad * 2 - 28 * u, H - pad * 2 - 40 * u));
}

/* ---------- 서버에서 읽기, 실패하면 마지막으로 받아 둔 내용 ---------- */
function cachePath() {
  const fm = FileManager.local();
  return fm.joinPath(fm.documentsDirectory(), CACHE_FILE);
}
function readCache() {
  try { const fm = FileManager.local(), p = cachePath(); return fm.fileExists(p) ? JSON.parse(fm.readString(p)) : null; }
  catch (e) { return null; }
}
async function load(key, today) {
  const url = SERVER + '/api/widget?from=' + today + '&to=' + addDays(today, DAYS_AHEAD);
  let status = 0;
  try {
    const req = new Request(url);
    req.headers = { Authorization: 'Bearer ' + key, Accept: 'application/json' };
    req.timeoutInterval = 12;
    const body = await req.loadString();
    status = (req.response && req.response.statusCode) || 0;
    if (status === 200) {
      const data = JSON.parse(body);
      try { FileManager.local().writeString(cachePath(), JSON.stringify({ at: Date.now(), data })); } catch (e) {}
      return { data };
    }
  } catch (e) { status = status || -1; }
  if (status === 401) {
    try { const fm = FileManager.local(); if (fm.fileExists(cachePath())) fm.remove(cachePath()); } catch (e) {}
    return { title: '위젯 키를 확인해 주세요', msg: '키가 새로 만들어졌거나 삭제됐어요. Scriptable에서 이 스크립트를 실행해 새 키를 넣어 주세요.' };
  }
  const c = readCache();
  if (c && c.data) return { data: c.data, stale: true };
  return { title: '불러오지 못했어요', msg: '인터넷 연결을 확인해 주세요. 15분쯤 뒤에 다시 시도해요.' };
}

function parseKind(p) {
  const k = String(p || '').trim().toLowerCase();
  return k === 'week' || k === 'dday' ? k : 'day';
}
function render(kind, fam, data, today, dark, msg) {
  const T = dark ? DARK : LIGHT, sz = widgetSize(fam), ctx = mk(sz.w, sz.h);
  background(ctx, T, sz.w, sz.h);
  if (!data) drawMessage(ctx, T, sz.w, sz.h, msg.title, msg.msg);
  else if (kind === 'week') drawWeek(ctx, T, sz.w, sz.h, data, today, fam);
  else if (kind === 'dday') drawDday(ctx, T, sz.w, sz.h, data, today, fam);
  else drawDay(ctx, T, sz.w, sz.h, data, today, fam);
  return ctx.getImage();
}
async function makeWidget(kind, fam) {
  const today = isoOf(new Date());
  const key = Keychain.contains(KEY_NAME) ? Keychain.get(KEY_NAME) : '';
  let r;
  if (!key) r = { title: '위젯 키가 필요해요', msg: 'Scriptable 앱에서 이 스크립트를 한 번 실행하고, 앱 설정 → 위젯에서 만든 키를 붙여 넣어 주세요.' };
  else r = await load(key, today);
  const w = new ListWidget();
  w.setPadding(0, 0, 0, 0);
  w.backgroundImage = render(kind, fam, r.data || null, today, Device.isUsingDarkAppearance(), r);
  w.addSpacer();
  w.url = SERVER + '/';
  w.refreshAfterDate = new Date(Date.now() + REFRESH_MIN * 60 * 1000);
  return w;
}

/* ---------- Scriptable 앱 안에서 실행: 키 넣기 · 미리 보기 ---------- */
async function askKey() {
  const a = new Alert();
  a.title = '위젯 키';
  a.message = 'to do planner 앱 → 설정 → 위젯에서 "위젯 키 만들기"를 누르고, 복사한 키를 붙여 넣어 주세요. 키로는 일정을 읽기만 할 수 있어요.';
  a.addSecureTextField('pwk.…', '');
  a.addAction('저장');
  a.addCancelAction('취소');
  if (await a.presentAlert() !== 0) return false;
  const v = a.textFieldValue(0).trim();
  if (!/^pwk\.[A-Za-z0-9_-]{43}$/.test(v)) {
    const e = new Alert(); e.title = '키 모양이 달라요'; e.message = 'pwk. 로 시작하는 키 전체를 붙여 넣어 주세요.'; e.addAction('확인');
    await e.presentAlert(); return false;
  }
  Keychain.set(KEY_NAME, v);
  try { const fm = FileManager.local(); if (fm.fileExists(cachePath())) fm.remove(cachePath()); } catch (e) {}
  return true;
}
async function appMenu() {
  if (!Keychain.contains(KEY_NAME) && !(await askKey())) return;
  const items = [['하루 (큰 크기)', 'day', 'large'], ['주간 (중간 크기)', 'week', 'medium'], ['주간 (큰 크기)', 'week', 'large'],
                 ['D-day (작은 크기)', 'dday', 'small'], ['D-day (중간 크기)', 'dday', 'medium']];
  const a = new Alert();
  a.title = 'to do planner 위젯';
  a.message = '위젯 키가 저장돼 있어요. 미리 보기를 고르거나 키를 바꿀 수 있어요.';
  items.forEach(i => a.addAction('미리 보기: ' + i[0]));
  a.addAction('위젯 키 바꾸기');
  a.addDestructiveAction('위젯 키 지우기');
  a.addCancelAction('닫기');
  const i = await a.presentSheet();
  if (i < 0) return;
  if (i < items.length) {
    const w = await makeWidget(items[i][1], items[i][2]);
    if (items[i][2] === 'small') await w.presentSmall(); else if (items[i][2] === 'medium') await w.presentMedium(); else await w.presentLarge();
  } else if (i === items.length) await askKey();
  else if (i === items.length + 1) { Keychain.remove(KEY_NAME); try { FileManager.local().remove(cachePath()); } catch (e) {} }
}

async function main() {
  if (config.runsInWidget) {
    Script.setWidget(await makeWidget(parseKind(args.widgetParameter), config.widgetFamily || 'large'));
  } else {
    await appMenu();
  }
  Script.complete();
}

await main();
