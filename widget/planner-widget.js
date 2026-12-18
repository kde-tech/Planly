// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: brown; icon-glyph: calendar-alt;

/* to do planner · 홈 화면 · 잠금 화면 위젯 (Scriptable, iPhone · iPad) — 이 파일 하나로 모든 종류를 만든다

   위젯 편집 → Parameter 칸에 적는 값 (비워 두면 main glass)
     main glass  메인 글자 위젯 (큰 크기): 위쪽 절반 이번 달 달력, 아래쪽 절반 오늘의 TASKS · TIME TABLE
     main        같은 배치의 그림 위젯 (큰 크기, 기본 모양 홈 화면용 진주빛 디자인)
     lock        잠금 화면 위젯: 직사각형 = 오늘 날짜 · 이름 · 남은 할 일 두 개, 원형 = 남은 개수,
                 시계 위 한 줄 = "할 일 N개 · 다음 …". 홈 화면 크기에 넣으면 같은 내용을 큰 글자로
                 (잠금 화면 크기에 놓으면 Parameter와 상관없이 lock)
     day         하루 위젯: 날짜 · D-day 칩 · 오늘의 이름, 그 아래 TASKS(왼쪽)와 TIME TABLE(오른쪽)
                 (작은 크기는 TIME TABLE 없이 할 일 목록, 중간 크기는 할 일 5줄 · 얇은 TIME TABLE)
     week        주간 위젯 (중간 크기, 큰 크기면 4칸씩 두 줄)
     dday        D-day 위젯 (작은 크기 · 중간 크기)
     day glass · week glass · dday glass   위 세 가지의 글자 위젯
     month glass 달력만 나오는 글자 위젯: 위젯 칸 전체를 이번 달 달력으로 (TASKS · TIME TABLE 없음)
     month       같은 구성의 그림 위젯 (기본 모양 홈 화면용, 앱의 월 달력처럼 진주빛 볼록한 칸)

   month · month glass는 홈 화면 전용이고 위젯 크기에 따라 배치가 바뀐다 (잠금 화면에 넣으면 lock 모양)
     작은 크기   숫자만 있는 작은 달력: 오늘 강조와 ★(특별한 날) · !(마감일) · •(남은 할 일) 표시만
     중간 크기   왼쪽 숫자만 있는 달력, 오른쪽 이번 달의 다가오는 특별한 날 · 공휴일 · 마감일 "12/25 성탄절" 최대 5줄
     큰 크기 · 아주 큰 크기(아이패드) · 세로로 긴 크기
                 맨 위 "2026년 12월"과 가까운 D-day 칩(큰 크기 2개, 그 밖 3개), 요일 줄, 주 수만큼 줄(5~6줄)이 칸을 꽉 채운다.
                 칸 안: 날짜 숫자(★ · !) 아래 특별한 날 → 공휴일 → 마감일 이름 한 줄씩, 맨 아래 남은 할 일 "•2".
                 기간으로 정한 특별한 날은 칸 배경(그림 위젯은 연한 초록 띠)과, 시작 칸 · 주의 첫 칸에 이름

   main · main glass는 위젯 크기에 따라 배치가 바뀐다
     작은 크기   오늘 날짜 · 요일, 남은 할 일 개수, 가장 가까운 할 일 두 개
     중간 크기   왼쪽 이번 달 달력(숫자만), 오른쪽 오늘 할 일 최대 5개
     큰 크기     위쪽 절반 달력, 아래쪽 절반 TASKS · TIME TABLE
     세로로 긴 크기 (폭 약 345, 높이 약 555)  위 45% 달력(칸마다 특별한 날 · 공휴일 · 마감일 이름),
                 오늘 날짜 줄, 아래 50% TASKS(12줄 이상) · TIME TABLE(매 시간, 블록 안에 할 일 이름)
   config.widgetFamily가 모르는 값이면 세로로 긴 크기로 보고, 마지막 칸이 늘어나 위젯 칸을 꽉 채운다.

   Parameter에 함께 적을 수 있는 말 (예: "main glass debug")
     debug       위젯 맨 위에 widgetFamily 값 · 화면 크기 · 계산한 위젯 크기를 작은 글자로
     tall        크기 값과 상관없이 세로로 긴 크기 배치로
     345x555     위젯 크기를 직접 정한다 (포인트, 폭x높이)
     noupdate    자동 업데이트를 하지 않는다

   자동 업데이트: 위젯이 하루 한 번 GitHub의 최신 파일과 비교해서, 새 버전이면 이 스크립트를 덮어쓴다
   (끝까지 받았는지 · 문법 오류가 없는지 확인한 뒤에만). Scriptable 앱 메뉴의 "지금 업데이트 확인"으로 바로 할 수도 있다.

   glass와 lock은 그림(DrawContext · addImage · backgroundImage) 없이 addStack · addText만 쓴다.
   배경을 비워 두어 아이폰의 투명·색조 모양이 그대로 보이고, 색 대신 굵기 · 크기 · 투명도 · 기호로 구분한다.

   플래너 앱의 "위젯 새로 고침" 버튼은 scriptable:///run/스크립트이름?refresh=1 로 이 스크립트를 실행한다:
   메뉴 없이 서버에서 새로 받아 캐시를 갱신하고 플래너(todoplanner.pages.dev)로 돌아간다.

   위젯 키는 이 파일에 적지 않는다. Scriptable 앱에서 이 스크립트를 한 번 실행하면
   키를 물어보고 iPhone Keychain에 저장한다. 키는 앱 설정 → 위젯에서 만든다(읽기 전용).

   그림 위젯은 DrawContext로 그린다(볼록한 카드, 모눈, 색칠된 칸은 텍스트 쌓기로는 안 된다).
   그림은 배경(backgroundImage)이 아니라 내용(addImage)으로 넣는다. 아이폰 홈 화면이 투명·색조 모양이면
   배경 그림은 지워지기 때문이다. 배경색은 ListWidget의 backgroundGradient로 따로 준다.
   respectScreenScale로 레티나 배율에 맞춰 그리고, 위젯이 그리다 멈춘 적이 있으면(메모리 한도) 2배로 고정해 그린다. */

const SERVER = 'https://todoplanner.pages.dev';
const KEY_NAME = 'planly.widgetKey';
const CACHE_FILE = 'planly-widget-cache.json';
const REFRESH_MIN = 15;
const TIMEOUT_S = 8;           // 네트워크 타임아웃 (초)
const RENDER_FLAG = 'planly-widget-rendering';   // 그리는 동안만 있는 파일: 남아 있으면 지난번에 그리다 멈춘 것
const X2_FILE = 'planly-widget-x2';              // 있으면 respectScreenScale 대신 2배 고정으로 그린다
const LITE_FILE = 'planly-widget-lite';          // 있으면 글자 위젯을 스택 수를 더 줄여 만든다
const MAIN_CACHE_FILE = 'planly-widget-cache-main.json';   // main 위젯: 이번 달 달력(최대 42일) 응답
const DAYS_AHEAD = 7;          // 오늘 + 7일 = 8칸 (주간 위젯), 세 위젯이 같은 응답과 캐시를 함께 쓴다

/* ---------- 크기: 여기 숫자만 바꾸면 그림 위젯과 글자 위젯이 함께 바뀐다 ----------
   FONT_SCALE은 달력(월 달력의 머리 · 요일 · 날짜 숫자 · 칸 안 표시)과 month · month glass를 뺀 모든 글자에 곱한다.
   ROW_SCALE은 TASKS 한 줄의 최소 높이에 곱한다: 줄 수는 약 1/ROW_SCALE(≈ 70%)로 줄고, 카드는 그대로 꽉 찬다. */
const FONT_SCALE = 1.18;       // 글자 배율
const ROW_SCALE = 1.4;         // TASKS 줄 높이 배율
const GAP_SCALE = 1.5;         // TASKS 줄 안 좌우 간격(점 · 내용 · 시간 · 체크 사이) 배율
const ROW_FILL = 0.56;         // TASKS 한 줄 높이 중 글자가 차지할 수 있는 비율 (나머지가 위아래 여백)
const TIME_K = 0.72;           // TASKS 시간 글자 = 내용 글자 × TIME_K
const fz = n => n * FONT_SCALE;
/* TASKS 줄 수: 지금 기준 줄 수(n)를 ROW_SCALE로 나눠 반올림, 2줄 이상 */
const rowsOf = n => Math.max(2, Math.round(n / ROW_SCALE));
/* 높이 h에 한 줄 최소 높이 rowMin(지금 기준)으로 들어가는 줄 수 → ROW_SCALE만큼 키운 줄로 */
const rowsIn = (h, rowMin) => Math.max(2, Math.round(h / (rowMin * ROW_SCALE)));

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
/* 세로로 긴 크기 (홈 화면 4칸 × 6줄): [폭, 높이]. 폭 = 중간 크기 폭, 높이 = 큰 크기 높이 × 2 − 작은 크기 높이
   (작은 크기 세 줄 + 그 사이 틈 두 개). 실제 값은 Parameter에 debug를 넣어 확인하고, 다르면 345x555처럼 적는다 */
const TALL = {
  '440x956': [364, 594], '430x932': [364, 594], '428x926': [364, 594], '414x896': [360, 589],
  '414x736': [348, 555], '402x874': [344, 562], '393x852': [338, 550], '390x844': [338, 550],
  '375x812': [329, 535], '360x780': [329, 535], '375x667': [321, 500], '320x568': [292, 481]
};
const DEBUG_H = 16;            // debug 글자 줄이 차지하는 높이
const STAMP_H = 14;            // 글자 위젯 맨 아래 "00:47 갱신" 줄이 차지하는 높이 (글자 8 + 줄 사이 틈)
let STAMP = false;             // 글자 위젯을 만드는 동안: 맨 아래 갱신 시각 줄만큼 높이를 비운다
let DEBUG = false;             // Parameter에 debug
let SIZE_FORCE = null;         // Parameter에 345x555 같은 값: [폭, 높이]
let FORCE_TALL = false;        // Parameter에 tall
let FLEX = false;              // 크기를 정확히 모른다: 고정 높이 대신 마지막 칸이 늘어나 위젯 칸을 채운다
function screenWH() {
  const s = Device.screenSize();
  return [Math.round(Math.min(s.width, s.height)), Math.round(Math.max(s.width, s.height))];
}
/* config.widgetFamily → 배치 이름: small · medium · large · extraLarge(아이패드) · tall(세로로 긴 크기) · accessory… */
function modeOf(fam) {
  const f = String(fam || '');
  if (f.startsWith('accessory')) return f;
  if (SIZE_FORCE) {
    const a = SIZE_FORCE[0], b = SIZE_FORCE[1];
    return b > a * 1.2 ? 'tall' : a > b * 1.6 ? 'medium' : a < 220 ? 'small' : a > 600 ? 'extraLarge' : 'large';
  }
  if (FORCE_TALL) return 'tall';
  if (f === 'small' || f === 'medium' || f === 'large') return f;
  if (f === 'extraLarge' && Device.isPad()) return f;
  return 'tall';               // extraLargePortrait 같은 새 크기 · 아이폰의 extraLarge · 모르는 값
}
function widgetSize(fam) {
  const dh = (DEBUG ? DEBUG_H : 0) + (STAMP ? STAMP_H : 0);
  if (SIZE_FORCE) return { w: SIZE_FORCE[0], h: SIZE_FORCE[1] - dh };
  const [a, b] = screenWH();
  let t = SIZES[a + 'x' + b];
  if (!t) {
    if (b >= 1000) t = [155, 342, 342, 715];
    else { const k = a / 390; t = [158 * k, 338 * k, 354 * k].map(Math.round); }
  }
  const xl = t[3] || t[1] * 2 + (t[1] - t[0] * 2);
  let r;
  if (fam === 'small') r = { w: t[0], h: t[0] };
  else if (fam === 'medium') r = { w: t[1], h: t[0] };
  else if (fam === 'extraLarge') r = { w: xl, h: t[2] };
  else if (fam === 'tall') { const v = TALL[a + 'x' + b]; r = v ? { w: v[0], h: v[1] } : { w: t[1], h: t[2] * 2 - t[0] }; }
  else r = { w: t[1], h: t[2] };
  return { w: r.w, h: r.h - dh };
}
/* Parameter에 debug: 맨 위에 widgetFamily 값 · 화면 크기 · 계산한 위젯 크기 */
function debugLine(w, raw, fam) {
  let info = '';
  try {
    const s = Device.screenSize(), sz = widgetSize(fam);
    info = ' · 화면 ' + Math.round(s.width) + '×' + Math.round(s.height) + ' · 계산 ' + Math.round(sz.w) + '×' + Math.round(sz.h + DEBUG_H);
  } catch (e) {}
  const row = w.addStack();
  row.layoutHorizontally();
  row.addSpacer();
  const t = row.addText('widgetFamily: ' + (raw === undefined ? 'undefined' : JSON.stringify(raw)) + ' → ' + fam + (FLEX ? ' (늘림)' : '') + info);
  t.font = Font.mediumSystemFont(7.5);
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.5;
  t.textColor = Color.dynamic(new Color('#1C1C1E'), new Color('#FFFFFF'));
  row.addSpacer();
}

/* ---------- 그리기 도구 ---------- */
/* 가벼운 설정: 위젯 안에서는 미리 보기보다 단계 수를 더 줄인다 (위젯은 메모리 한도가 작다) */
const Q = config.runsInWidget ? { card: 10, cell: 5, shadow: 2 } : { card: 16, cell: 8, shadow: 2 };
/* SC: 좌표 배율. respectScreenScale을 쓰면 1, 2배 고정으로 그리면 2 */
let SC = 1;
const Pt = (x, y) => new Point(x * SC, y * SC);
const Rc = (x, y, w, h) => new Rect(x * SC, y * SC, w * SC, h * SC);
const lineW = (ctx, v) => ctx.setLineWidth(v * SC);
function C(c) { return Array.isArray(c) ? new Color(c[0], c[1]) : new Color(c); }
function hexMix(a, b, t) {
  const p = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function F(size, w) {
  size *= SC;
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

function mk(W, H, x2) {
  const ctx = new DrawContext();
  SC = x2 ? 2 : 1;
  ctx.respectScreenScale = !x2;      // 레티나: 화면 배율(2x·3x)로 그린다. x2면 2배 크기 캔버스에 직접 2배로 그린다
  ctx.size = new Size(W * SC, H * SC);
  ctx.opaque = false;                // 투명 바탕: 배경은 위젯의 backgroundGradient가 맡는다
  return ctx;
}
/* 모서리마다 반지름이 다른 둥근 사각형 */
function rrPath(x, y, w, h, tl, tr, br, bl) {
  const p = new Path(), P = (a, b) => Pt(a, b);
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
  else { const p = new Path(); p.addRoundedRect(Rc(x, y, w, h), r * SC, r * SC); ctx.addPath(p); }
  ctx.fillPath();
}
function strokeRR(ctx, x, y, w, h, r, color, lw) {
  r = Math.min(r, w / 2, h / 2);
  const p = new Path(); p.addRoundedRect(Rc(x, y, w, h), r * SC, r * SC);
  ctx.setStrokeColor(C(color)); lineW(ctx, lw); ctx.addPath(p); ctx.strokePath();
}
function hline(ctx, x0, x1, y, color, lw) {
  const p = new Path(); p.move(Pt(x0, y)); p.addLine(Pt(x1, y));
  ctx.setStrokeColor(C(color)); lineW(ctx, lw || 1); ctx.addPath(p); ctx.strokePath();
}
function vline(ctx, x, y0, y1, color, lw) {
  const p = new Path(); p.move(Pt(x, y0)); p.addLine(Pt(x, y1));
  ctx.setStrokeColor(C(color)); lineW(ctx, lw || 1); ctx.addPath(p); ctx.strokePath();
}
/* 글자: y는 줄의 위쪽. align l | c | r */
function text(ctx, s, x, y, w, size, color, o) {
  o = o || {};
  const str = o.nofit ? String(s) : fit(s, size, w, o.w);
  if (!str) return 0;
  ctx.setFont(F(size, o.w));
  ctx.setTextColor(C(color));
  if (o.align === 'c') ctx.setTextAlignedCenter(); else if (o.align === 'r') ctx.setTextAlignedRight(); else ctx.setTextAlignedLeft();
  ctx.drawTextInRect(str, Rc(x, y, w + 2, size * 1.25));
  const width = Math.min(w, tw(str, size, o.w));
  if (o.strike) {
    const x0 = o.align === 'r' ? x + w - width : o.align === 'c' ? x + (w - width) / 2 : x;
    hline(ctx, x0, x0 + width, y + size * 0.66, color, Math.max(0.8, size / 13));
  }
  return width;
}
const textMid = (ctx, s, x, cy, w, size, color, o) => text(ctx, s, x, cy - size * 0.62, w, size, color, o);

/* 볼록한 유리 카드: 그림자 · 흰 띠 · 샴페인빛 아랫선 · 흰 테두리 · 왼쪽 위가 밝은 둥근 그라데이션 · 안쪽 빛과 그늘 */
function convex(ctx, T, kind, x, y, w, h, r, o) {
  o = o || {};
  const S = T[kind], u = o.u || 1;
  r = Math.min(r, w / 2, h / 2);
  // 아래로 번지는 그림자
  const sh = S.shadow, n = Q.shadow;
  for (let k = n; k >= 1; k--) {
    const g = k * (kind === 'card' ? 3.2 : 2.0) * u;     // 겹 수를 줄인 만큼 간격을 넓혀 번짐 폭은 그대로
    fillRR(ctx, x - g * 0.4, y + g * 1.1, w + g * 0.8, h + g * 0.4, r + g * 0.4, [sh[0], sh[1] * 5 / 6 / n]);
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
  const steps = kind === 'card' ? Q.card : Q.cell, fx = ix + iw * 0.18;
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
  const r = Rc(cx - d / 2, cy - d / 2, d, d);
  ctx.setFillColor(C(on ? T.chkOn : T.chkBg)); ctx.fillEllipse(r);
  ctx.setStrokeColor(C(on ? T.chkOn : T.chkBd)); lineW(ctx, Math.max(1, d / 11));
  ctx.strokeEllipse(Rc(cx - d / 2 + 0.6, cy - d / 2 + 0.6, d - 1.2, d - 1.2));
  if (!on) return;
  const p = new Path(), k = d / 24;
  p.move(Pt(cx - 6 * k, cy + 0.5 * k)); p.addLine(Pt(cx - 2 * k, cy + 4.5 * k)); p.addLine(Pt(cx + 6.5 * k, cy - 4.5 * k));
  ctx.setStrokeColor(new Color('#FFFFFF')); lineW(ctx, Math.max(1.2, 2.6 * k)); ctx.addPath(p); ctx.strokePath();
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
  const dSize = fz(small ? 13 : 16) * u, rowH = fz(23) * u;
  let dateStr = small ? (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + WD[dt.getDay()] + '요일'
                      : dt.getFullYear() + '년 ' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + WD[dt.getDay()] + '요일';
  if (small && tw(dateStr, dSize, 's') > W - pad * 2 - 2) dateStr = dateStr.replace(/요일$/, '');      // 넘치면 12월 19일 토
  let y = pad;
  const dateW = text(ctx, dateStr, pad + 2, y + (rowH - dSize * 1.2) / 2, W - pad * 2, dSize, T.text, { w: 's' });
  if (!small) {
    const cs = fz(10.5) * u, ch = fz(21) * u, dd = sortedDdays(data, today);
    let cx = pad + 2 + dateW + 9 * u, cy = y + (rowH - ch) / 2, placed = 0, lines = 1;
    for (const x of dd) {
      const label = x.n + ' ' + ddLabel(x.d), w = Math.min(tw(label, cs, 's') + ch * 0.95, W - pad * 2);
      if (cx + w > W - pad) {
        if (placed || lines > 1 || fam !== 'extraLarge' && fam !== 'large' && fam !== 'tall') break;
        cx = pad; cy += rowH + 3 * u; lines++;
        if (cx + w > W - pad) break;
      }
      ddChip(ctx, T, cx, cy, w, ch, label, x.d, cs, u);
      cx += w + 6 * u; placed++;
    }
    y += rowH * lines + (lines - 1) * 3 * u;
    const names = day.names || [];
    if (names.length && fam !== 'medium') {          // 중간 크기는 높이가 모자라서 이름 줄 없이
      const ns = fz(10.5) * u; let nx = pad + 3;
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
  const ttW = small ? 0 : fam === 'medium' ? Math.round((W - pad * 2 - gap) * 0.36)
            : Math.round(Math.min(Math.max((W - pad * 2 - gap) * 0.38, 118 * u), 320 * u));
  const tkW = W - pad * 2 - (small ? 0 : gap + ttW);
  drawPlanner(ctx, T, u, pad, top, tkW, ttW, gap, ch, day.tasks || [], small,
    fam === 'medium' ? { maxRows: 5, rowMin: 14, auto: true, noNames: true } : { auto: true });
}

/* TASKS 카드와 TIME TABLE 카드 (하루 위젯 · 메인 위젯이 함께 쓴다). pad = 왼쪽 x, top = 위쪽 y */
function drawPlanner(ctx, T, u, pad, top, tkW, ttW, gap, ch, tasks, small, o) {
  o = o || {};      // rows: 줄 수 고정 · minRows: 줄 수 최소 · maxRows: 줄 수 최대 · rowMin: 한 줄 최소 높이 · fs: 글자 크기 · fsK: 줄 높이 대비 글자 비율
                    // auto: 시간 줄이 얇으면 시간 숫자를 3시간마다, 블록 이름은 빼고 · noNames: 블록 이름 없이
  const R = Math.round(24 * u);
  convex(ctx, T, 'card', pad, top, tkW, ch, R, { u });
  if (!small) convex(ctx, T, 'card', pad + tkW + gap, top, ttW, ch, R, { u });

  const hs = fz(10) * u, hh = fz(22) * u, ip = 11 * u;
  const header = (x, w, label, align) => {
    text(ctx, label, x + ip, top + 4 * u + (hh - hs * 1.2) / 2, w - ip * 2, hs, T.text2, { w: 's', align, nofit: true });
    hline(ctx, x + ip, x + w - ip, top + 4 * u + hh, T.line, 1);
    hline(ctx, x + ip, x + w - ip, top + 4 * u + hh + 1, T.lineHi, 1);
  };
  header(pad, tkW, 'TASKS', 'l');
  if (!small) header(pad + tkW + gap, ttW, 'TIME TABLE', 'r');
  const bTop = top + 4 * u + hh + 1, bBot = top + ch - 9 * u, bH = bBot - bTop;

  // ----- TASKS: 줄 · 점 · 내용 · 시간 · 둥근 체크
  // 줄 수: rows · maxRows · minRows는 지금 기준 값이고 rowsOf로 약 70%가 된다
  const N = o.rows ? rowsOf(o.rows) : Math.min(o.maxRows ? rowsOf(o.maxRows) : 99, Math.max(rowsOf(o.minRows || 3), rowsIn(bH, (o.rowMin || 22) * u))), lh = bH / N;
  const show = tasks.length > N ? tasks.slice(0, N - 1) : tasks.slice();
  const x0 = pad + ip, x1 = pad + tkW - ip;
  const fs = Math.min(fz(o.fs || 12.5) * u, lh * ROW_FILL), ts = fs * TIME_K, cd = Math.min(fz(14) * u, lh * 0.6);
  const dr = fz(6.5) * u, tx = x0 + 1 + dr + 4.5 * GAP_SCALE * u;      // 점 · 내용 사이
  for (let i = 0; i < N; i++) {
    const ly = bTop + i * lh, cy = ly + lh / 2;
    if (i < N - 1) { hline(ctx, x0, x1, ly + lh, T.line, 1); hline(ctx, x0, x1, ly + lh + 1, T.lineHi, 1); }
    const t = show[i];
    if (!t) {
      if (i === N - 1 && tasks.length > N) textMid(ctx, '+' + (tasks.length - (N - 1)) + '개', tx, cy, x1 - tx, fs * 0.95, T.text2, { w: 'm' });
      continue;
    }
    const timed = t.s != null, done = !!t.x, k = t.k % 6;
    if (timed) {
      ctx.setFillColor(done ? new Color(T.dark ? T.plf[k] : T.plb[k], 0.45) : C(T.dark ? T.plf[k] : T.plb[k]));
      ctx.fillEllipse(Rc(x0 + 1, cy - dr / 2, dr, dr));
      if (!T.dark) { ctx.setStrokeColor(C(T.line)); lineW(ctx, 0.8); ctx.strokeEllipse(Rc(x0 + 1, cy - dr / 2, dr, dr)); }
    }
    let right = x1 - cd - 1;
    check(ctx, T, x1 - cd / 2 - 0.5, cy, cd, done);
    if (timed) {
      const lab = clock(t.s) + '~' + clock(t.e), w = tw(lab, ts) + 2;
      textMid(ctx, lab, right - w - 4 * GAP_SCALE * u, cy, w, ts, done ? T.text3 : T.text2, { align: 'r', nofit: true });
      right -= w + 7 * GAP_SCALE * u;
    }
    textMid(ctx, t.t || '제목 없음', tx, cy, right - tx, fs, done ? T.done : T.text, { strike: done });
  }
  if (small) return;

  // ----- TIME TABLE: 한 시간 = 한 줄, 10분 = 한 칸
  const FROM = 6 * 60;
  const plStart = s => s < FROM ? s + 1440 : s;
  let TO = 24 * 60;
  tasks.forEach(t => { if (t.s != null) TO = Math.max(TO, Math.min(30 * 60, Math.ceil((plStart(t.s) + (t.e - t.s)) / 60) * 60)); });
  const rows = (TO - FROM) / 60, tx0 = pad + tkW + gap + ip - 2 * u, tx1 = pad + tkW + gap + ttW - ip + 2 * u;
  const hrW = fz(17) * u, gx = tx0 + hrW, gw = tx1 - gx, rh = bH / rows;
  const thin = !!o.auto && rh < fz(8.5) * u, every = thin ? 3 : 1;    // 줄이 얇으면 시간 숫자는 3시간마다
  const hrs = thin ? Math.min(fz(8) * u, rh * 1.8) : Math.min(fz(9.5) * u, rh * 0.66);
  for (let r = 0; r < rows; r++) {
    const ry = bTop + r * rh;
    if ((FROM / 60 + r) % every === 0) textMid(ctx, String(((FROM / 60 + r) % 12) || 12), tx0, ry + rh / 2, hrW - 1, hrs, T.text2, { w: 'm', align: 'c', nofit: true });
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
  const sgs = Math.min(fz(8.5) * u, rh * 0.6);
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
      if (s.first && w > 12 * u && !o.noNames && !thin) textMid(ctx, s.n || '', x + 3 * u, yy + hh2 / 2 + (s.last ? 0 : 0), w - 5 * u, sgs, s.x ? [T.plf[s.k], 0.5] : T.plf[s.k], { w: 'm' });
    });
  }
}

/* ================= week: 주간 위젯 ================= */
function drawWeek(ctx, T, W, H, data, today, fam) {
  const layout = fam === 'large' || fam === 'tall' ? [4, 2, true] : fam === 'small' ? [2, 2, false] : fam === 'extraLarge' ? [8, 1, true] : [8, 1, false];
  const cols = layout[0], rows = layout[1], titles = layout[2];
  const u = Math.max(0.8, Math.min(H / (rows === 2 ? 354 : 158), fam === 'tall' ? W / 338 : 9, 1.3)) * (fam === 'small' ? 0.95 : 1);
  const pad = Math.round(10 * u), g = Math.round((cols === 8 ? 4 : 7) * u);
  const cw0 = (W - pad * 2 - g * (cols - 1)) / cols, ch0 = (H - pad * 2 - g * (rows - 1)) / rows;
  const n = cols * rows, dates = [];
  for (let i = 0; i < n; i++) dates.push(addDays(today, i));
  const R = Math.min(15 * u, cw0 / 3), cp = (cols === 8 && !titles ? 3 : 5) * u;
  const wdS = fz(8.5) * u, numS = fz(titles ? 15 : 13.5) * u, nmS = fz(titles ? 9.5 : 8.2) * u, nmH = nmS * 1.3, bandH = fz(titles ? 13 : 11) * u;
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
        const ts = fz(9.5) * u, th = ts * 1.45;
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
        let lab = left ? '할 일 ' + left : '✓ 완료';
        if (tw(lab, nmS * 0.98, 'm') > inner) lab = left ? '○' + left : '✓';      // 좁은 칸: 줄여서 잘리지 않게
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
  const u = Math.max(0.8, Math.min(H / (fam === 'large' || fam === 'extraLarge' || fam === 'tall' ? 354 : 158), fam === 'tall' ? W / 338 : 9, 1.3));
  const pad = Math.round(11 * u), g = Math.round(7 * u);
  const list = sortedDdays(data, today);
  if (!list.length) {
    convex(ctx, T, 'card', pad, pad, W - pad * 2, H - pad * 2, 22 * u, { u });
    text(ctx, 'D-day', pad + 14 * u, pad + 12 * u, W - pad * 2 - 28 * u, fz(11) * u, T.text2, { w: 's' });
    textMid(ctx, '표시할 D-day가 없어요', pad + 10 * u, H / 2 + 4 * u, W - pad * 2 - 20 * u, fz(12) * u, T.text3, { align: 'c', w: 'm' });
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
    cols = fam === 'extraLarge' ? 4 : 2; rws = fam === 'extraLarge' ? 3 : fam === 'tall' ? 6 : 4;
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
  const big = Math.min(hh * 0.42, hw * 0.3, fz(40) * u), lab = ddLabel(h0.d);
  const bs = Math.min(big, (hw - 22 * u) / Math.max(3, tw(lab, 1, 'b')));
  const dd0 = fromISO(h0.date), sub = (dd0.getMonth() + 1) + '월 ' + dd0.getDate() + '일 (' + WD[dd0.getDay()] + ')';
  const ns = Math.min(fz(13.5) * u, hh * fz(0.15)), ss = Math.min(fz(10) * u, hh * fz(0.12));
  const block = ns * 1.3 + ss * 1.35 + bs * 1.15, by = hy + (hh - block) / 2;
  text(ctx, h0.n, hx + 12 * u, by, hw - 24 * u, ns, T.text, { w: 's' });
  text(ctx, sub, hx + 12 * u, by + ns * 1.3, hw - 24 * u, ss, T.text2, { w: 'm' });
  text(ctx, lab, hx + 11 * u, by + ns * 1.3 + ss * 1.35, hw - 22 * u, bs, T.dd, { w: 'b', nofit: true });
  // 나머지: 둥근 칩 (이름 · D-24)
  list.slice(1, 1 + chips.length).forEach((x, i) => {
    const [cx, cy, cw, chh] = chips[i], r = Math.min(chh / 2, 18 * u);
    convex(ctx, T, 'pill', cx, cy, cw, chh, r, { u: u * 0.7, today: x.d === 0 });
    const a = Math.min(fz(9.5) * u, chh * fz(0.24)), b = Math.min(fz(13.5) * u, chh * fz(0.32)), blk = a * 1.25 + b * 1.15, ty = cy + (chh - blk) / 2;
    const ip = Math.max(r * 0.55, 7 * u);
    text(ctx, x.n, cx + ip, ty, cw - ip * 2, a, T.text2, { w: 'm', align: 'c' });
    text(ctx, ddLabel(x.d), cx + ip, ty + a * 1.25, cw - ip * 2, b, T.dd, { w: 's', align: 'c' });
  });
}

/* ---------- 이번 달 달력: 6주까지 (main 위젯) ---------- */
function monthGrid(today) {
  const d = fromISO(today), first = new Date(d.getFullYear(), d.getMonth(), 1);
  const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((first.getDay() + dim) / 7);
  const from = addDays(isoOf(first), -first.getDay());
  return { from, to: addDays(from, weeks * 7 - 1), weeks, year: d.getFullYear(), month: d.getMonth() };
}
/* 칸에 붙일 표시: 특별한 날 ★ · 마감일 ! · 남은 할 일 • (기간은 배경, 공휴일은 굵은 숫자) */
function calMarks(day) {
  const names = day.names || [];
  return {
    hol: names.some(o => o.h),
    spc: names.some(o => o.c !== 'due' && !o.h && !o.r),
    due: names.some(o => o.c === 'due'),
    left: day.left != null ? day.left : (day.tasks || []).filter(t => !t.x).length
  };
}
const rangeAt = (data, iso) => (data.ranges || []).find(x => x.from <= iso && iso <= x.to);

/* 달력 칸에 적을 이름: 특별한 날 → 공휴일 → 마감일 (기간은 띠로 그리므로 뺀다) */
function cellNames(day) {
  const ns = (day.names || []).filter(o => !o.r && o.n);
  return ns.filter(o => o.c !== 'due' && !o.h).concat(ns.filter(o => o.h), ns.filter(o => o.c === 'due' && !o.h));
}
/* 오늘의 이름 전부 (기간 이름은 마지막에) */
const todayNames = day => cellNames(day).concat((day.names || []).filter(o => o.r && o.n)).map(o => o.n);
const longDate = iso => { const d = fromISO(iso); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일'; };
/* 가장 가까운 남은 할 일 n개: 오늘은 아직 안 지난 시간 일 → 시간 없는 일 → 지난 시간 일, 그다음 내일부터 차례로 */
function nearTasks(data, today, n) {
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes(), out = [];
  for (let i = 0; i < 15 && out.length < n; i++) {
    const iso = addDays(today, i), day = (data.days || []).find(d => d.date === iso);
    if (!day) continue;
    let left = byTime((day.tasks || []).filter(t => !t.x));
    if (i === 0) {
      const up = left.filter(t => t.s != null && (t.e != null ? t.e : t.s) > nowMin);
      left = up.concat(left.filter(t => t.s == null), left.filter(t => t.s != null && !up.includes(t)));
    }
    left.forEach(t => out.push({ t, iso }));
  }
  return out.slice(0, n);
}
const nearLabel = (x, today) => (x.iso !== today ? fromISO(x.iso).getDate() + '일 ' : '') + (x.t.s != null ? clock(x.t.s) + ' ' : '') + (x.t.t || '제목 없음');

/* 이번 달 달력 카드 (그림). o.mini: 숫자만(중간 크기) · o.names: 칸마다 이름 줄(세로로 긴 크기) · o.chips: D-day 칩 개수 */
function drawMonth(ctx, T, u, X, Y, Wc, Hc, data, today, o) {
  o = o || {};
  const g = monthGrid(today), mini = !!o.mini, names = !!o.names, cmp = mini || !!o.short;   // short: 작은 머리("12월") · 작은 칩
  convex(ctx, T, 'card', X, Y, Wc, Hc, Math.round((cmp ? 16 : 20) * u), { u });
  // 머리: 2026년 12월 · 가까운 D-day 칩
  const ip = (cmp ? 7 : 10) * u, hx = X + ip, hw = Wc - ip * 2, hS = (cmp ? 12 : 14) * u, hH = (cmp ? 17 : 22) * u, hy = Y + (cmp ? 4 : 6) * u;
  const titleW = text(ctx, cmp ? (g.month + 1) + '월' : g.year + '년 ' + (g.month + 1) + '월', hx + 2 * u, hy + (hH - hS * 1.2) / 2, hw * 0.55, hS, T.text, { w: 's' });
  if (!mini) {
    const cs = (cmp ? 8.5 : 10) * u, chh = (cmp ? 15 : 19) * u, gc = 5 * u, room = hw - titleW - 10 * u, chips = [];
    let tot = 0;
    for (const x of sortedDdays(data, today).slice(0, o.chips || 1)) {
      const label = x.n + ' ' + ddLabel(x.d), cw = Math.min(tw(label, cs, 's') + chh * 0.95, hw * 0.45);
      if (chips.length && tot + gc + cw > room) break;
      tot += (chips.length ? gc : 0) + cw; chips.push([label, cw, x.d]);
    }
    let cx = hx + hw - tot;
    chips.forEach(c => { ddChip(ctx, T, cx, hy + (hH - chh) / 2, c[1], chh, c[0], c[2], cs, u); cx += c[1] + gc; });
  }
  // 요일 줄
  const wdS = (cmp ? 8 : 8.5) * u, wdY = hy + hH + (cmp ? 1 : 2) * u, colW = hw / 7;
  for (let i = 0; i < 7; i++) text(ctx, WD[i], hx + i * colW, wdY, colW, wdS, i === 0 ? T.sun : i === 6 ? T.sat : T.text2, { w: 'm', align: 'c', nofit: true });
  // 날짜 칸: 남은 높이를 주 수로 나눠 꽉 채운다
  const gy = wdY + wdS * 1.3 + 1 * u, gBot = Y + Hc - (cmp ? 5 : 6) * u, rowH = (gBot - gy) / g.weeks;
  const numS = names ? Math.min(11 * u, rowH * 0.34) : Math.min((mini ? 10.5 : 11.5) * u, rowH * (mini ? 0.62 : 0.5));
  const mS = names ? Math.max(6.5 * u, Math.min(8 * u, rowH * 0.22)) : Math.min(7.5 * u, rowH * 0.3);
  const nl = names ? Math.max(0, Math.min(3, Math.floor((rowH - 4 * u - numS * 1.25) / (mS * 1.22)))) : 0;
  for (let i = 0; i < g.weeks * 7; i++) {
    const iso = addDays(g.from, i), d = fromISO(iso), wd = d.getDay(), day = dayOf(data, iso), m = calMarks(day);
    const cx = hx + (i % 7) * colW, cy = gy + Math.floor(i / 7) * rowH, inM = d.getMonth() === g.month;
    const rg = rangeAt(data, iso);
    if (rg) {   // 기간: 칸을 잇는 띠, 시작과 끝(또는 줄의 끝)만 둥글다
      const st = rg.from === iso || wd === 0, en = rg.to === iso || wd === 6, rad = (rowH - 3 * u) / 2;
      fillRR(ctx, cx + (st ? 1 * u : 0), cy + 1.5 * u, colW - (st ? 1 * u : 0) - (en ? 1 * u : 0), rowH - 3 * u, 0,
        inM ? (rg.red ? T.bandRed : T.band) : [rg.red ? T.bandRed : T.band, 0.5], [st ? rad : 0, en ? rad : 0, en ? rad : 0, st ? rad : 0]);
    }
    if (iso === today) convex(ctx, T, 'cell', cx + 1.5 * u, cy + 1 * u, colW - 3 * u, rowH - 2 * u, 8 * u, { u: u * 0.5, today: true });
    const red = m.hol || wd === 0 || day.color === 'red';
    const col = day.color === 'spc' ? T.spc : red ? T.sun : wd === 6 ? T.sat : T.text;
    const fade = c => inM ? c : [Array.isArray(c) ? c[0] : c, 0.4];
    if (names) {
      // 왼쪽 위 날짜 숫자, 오른쪽 위 "•2"(남은 할 일), 그 아래 이름 한 줄씩 (넘치면 …)
      const nx = cx + 3 * u, nw = colW - 6 * u, ty = cy + 2.5 * u;
      text(ctx, String(d.getDate()), nx, ty, nw, numS, fade(col), { w: red ? 'b' : 'm', nofit: true });
      if (inM && m.left) text(ctx, '•' + m.left, nx, ty + (numS - mS) * 0.55, nw, mS, T.text2, { w: 's', align: 'r' });
      if (inM && nl) {
        const list = cellNames(day);
        list.slice(0, nl).forEach((x, k) => {
          const c2 = x.h || x.c === 'red' ? T.sun : x.c === 'due' ? T.due : T.spc;
          const s = k === nl - 1 && list.length > nl ? x.n + '…' : x.n;
          text(ctx, s, nx, ty + numS * 1.25 + k * mS * 1.22, nw, mS, c2, { w: 'm' });
        });
      }
      continue;
    }
    if (mini) { text(ctx, String(d.getDate()), cx, cy + (rowH - numS * 1.2) / 2, colW, numS, fade(col), { w: red ? 'b' : 'm', align: 'c', nofit: true }); continue; }
    const marks = [];
    if (m.spc) marks.push(['★', T.spc]);
    if (m.due) marks.push(['!', T.due]);
    if (m.left) marks.push(['•', T.text2]);
    const block = numS * 1.2 + (marks.length ? mS * 1.1 : 0), ty = cy + (rowH - block) / 2;
    text(ctx, String(d.getDate()), cx, ty, colW, numS, fade(col), { w: red ? 'b' : 'm', align: 'c', nofit: true });
    if (marks.length) {
      const ws = marks.map(x => tw(x[0], mS, 'b')), tot = ws.reduce((a, b) => a + b, 0) + (marks.length - 1) * 1.5 * u;
      let mx = cx + (colW - tot) / 2;
      marks.forEach((x, k) => { text(ctx, x[0], mx, ty + numS * 1.15, ws[k] + 1, mS, fade(x[1]), { w: 'b', nofit: true }); mx += ws[k] + 1.5 * u; });
    }
  }
}

/* ================= main: 메인 위젯 (그림) =================
   큰 크기: 위쪽 절반 이번 달 달력 카드, 아래쪽 절반 TASKS 카드(58%) · TIME TABLE 카드(42%) */
function drawMain(ctx, T, W, H, data, today, fam) {
  const u = Math.max(0.8, Math.min(W / 338, H / 354, 1.25)), pad = Math.round(10 * u), gap = Math.round(6 * u);
  const iw = W - pad * 2, topH = Math.round((H - pad * 2 - gap) / 2), top2 = pad + topH + gap, ch = H - pad - top2;
  drawMonth(ctx, T, u, pad, pad, iw, topH, data, today, { chips: 1 });
  // 아래: 오늘의 TASKS · TIME TABLE
  const tkW = Math.round((iw - gap) * 0.58), ttW = iw - gap - tkW;
  drawPlanner(ctx, T, u, pad, top2, tkW, ttW, gap, ch, dayOf(data, today).tasks || [], false);
}
/* 작은 크기: 오늘 날짜 · 요일, 남은 할 일 개수, 가장 가까운 할 일 두 개 */
function drawMainSmall(ctx, T, W, H, data, today) {
  const u = Math.max(0.8, Math.min(W / 158, H / 158, 1.3)), pad = Math.round(10 * u), dt = fromISO(today);
  const iw = W - pad * 2, ih = H - pad * 2;
  convex(ctx, T, 'card', pad, pad, iw, ih, Math.round(20 * u), { u });
  const x = pad + 12 * u, w = iw - 24 * u;
  let y = pad + 10 * u;
  const dS = fz(15) * u, wS = fz(11.5) * u, dStr = (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일';
  // 날짜와 요일이 한 줄에 다 안 들어가면 요일을 "토"처럼 줄인다
  const wStr = tw(dStr, dS, 'b') + 6 * u + tw(WD[dt.getDay()] + '요일', wS, 'm') <= w ? WD[dt.getDay()] + '요일' : WD[dt.getDay()];
  text(ctx, dStr, x, y, w - tw(wStr, wS, 'm') - 4 * u, dS, T.text, { w: 'b' });
  text(ctx, wStr, x, y + (dS - wS) * 0.7, w, wS, dt.getDay() === 0 ? T.sun : dt.getDay() === 6 ? T.sat : T.text2, { w: 'm', align: 'r' });
  y += dS * 1.45;
  const left = calMarks(dayOf(data, today)).left, nS = Math.min(fz(28) * u, ih * 0.2), lS = fz(9.5) * u;
  text(ctx, '남은 할 일', x, y, w, lS, T.text2, { w: 'm' });
  y += lS * 1.35;
  const nW = text(ctx, String(left), x, y, w * 0.6, nS, T.dd, { w: 'b', nofit: true });
  text(ctx, '개', x + nW + 3 * u, y + nS * 0.42, w, fz(12) * u, T.text2, { w: 'm' });
  y += nS * 1.25;
  // 가장 가까운 할 일 두 줄: 남은 높이를 반씩
  const near = nearTasks(data, today, 2), rowH = (pad + ih - 6 * u - y) / 2, fs = Math.min(fz(11.5) * u, rowH * ROW_FILL), cd = Math.min(fz(12) * u, rowH * 0.6);
  for (let i = 0; i < 2; i++) {
    const ry = y + i * rowH, cy = ry + rowH / 2;
    hline(ctx, x, x + w, ry, T.line, 1); hline(ctx, x, x + w, ry + 1, T.lineHi, 1);
    const t = near[i];
    if (!t) { if (i === 0) textMid(ctx, '남은 할 일이 없어요', x, cy, w, fs, T.text3, { w: 'm' }); continue; }
    check(ctx, T, x + cd / 2, cy, cd, false);
    textMid(ctx, nearLabel(t, today), x + cd + 6 * GAP_SCALE * u, cy, w - cd - 6 * GAP_SCALE * u, fs, T.text, { w: 'm' });
  }
}
/* 중간 크기: 왼쪽 이번 달 달력(숫자만), 오른쪽 오늘 할 일 최대 5개 */
function drawMainMedium(ctx, T, W, H, data, today) {
  const u = Math.max(0.8, Math.min(W / 338, H / 158, 1.25)), pad = Math.round(10 * u), gap = Math.round(6 * u);
  const iw = W - pad * 2, ih = H - pad * 2, calW = Math.round((iw - gap) * 0.48);
  drawMonth(ctx, T, u, pad, pad, calW, ih, data, today, { mini: true });
  drawPlanner(ctx, T, u, pad + calW + gap, pad, iw - calW - gap, 0, 0, ih, dayOf(data, today).tasks || [], true, { rows: 5 });
}
/* 세로로 긴 크기: 위 45% 달력(이름 줄 · D-day 칩 3개) · 오늘 날짜 줄 · 아래 50% TASKS(12줄 이상) · TIME TABLE */
function drawMainTall(ctx, T, W, H, data, today) {
  const u = Math.max(0.8, Math.min(W / 338, 1.25)), pad = Math.round(10 * u), gap = Math.round(6 * u);
  const iw = W - pad * 2, calH = Math.round((H - pad * 2) * 0.45);
  drawMonth(ctx, T, u, pad, pad, iw, calH, data, today, { names: true, chips: 3 });
  // 오늘 날짜 제목 한 줄과 오늘의 이름들
  const day = dayOf(data, today), s1 = fz(13) * u, s2 = fz(10.5) * u;
  let y = pad + calH + gap + 2 * u;
  const w1 = text(ctx, longDate(today), pad + 4 * u, y, iw * 0.6, s1, T.text, { w: 'b' });
  let nx = pad + 4 * u + w1 + 9 * u;
  for (const x of cellNames(day).concat((day.names || []).filter(o => o.r && o.n))) {
    if (nx > pad + iw - 24 * u) break;
    const c2 = x.h || x.c === 'red' || x.red ? T.sun : x.c === 'due' ? T.due : T.spc;
    nx += text(ctx, x.n, nx, y + (s1 - s2) * 0.6, pad + iw - nx, s2, c2, { w: 's' }) + 8 * u;
  }
  y += s1 * 1.4 + 2 * u;
  const tkW = Math.round((iw - gap) * 0.58), ttW = iw - gap - tkW;
  drawPlanner(ctx, T, u, pad, y, tkW, ttW, gap, H - pad - y, day.tasks || [], false, { minRows: 12, rowMin: 21, fs: 13.5 });
}

/* ================= month: 달력만 (month · month glass가 함께 쓰는 것) ================= */
const MONTH_CHIPS = { small: 1, medium: 1, large: 2, extraLarge: 3, tall: 3 };   // 머리 줄 D-day 칩 개수
const mdOf = iso => { const p = partsOf(iso); return p[1] + '/' + p[2]; };
/* 칸에 적을 이름: 기간 이름(시작 칸 · 주의 첫 칸 · 그 달 1일에만) → 특별한 날 → 공휴일 → 마감일 */
function monthCellNames(data, iso, wd) {
  return (data.ranges || []).filter(x => x.from <= iso && iso <= x.to && (x.from === iso || wd === 0 || iso.slice(8) === '01'))
    .map(x => ({ n: x.n, c: x.red ? 'red' : 'spc', r: 1 })).concat(cellNames(dayOf(data, iso)));
}
/* 이번 달의 다가오는 날 n개 (오늘부터 말일까지, 가까운 순서). k: 0 특별한 날 · 1 공휴일 · 2 마감일. 진행 중인 기간은 "12/15~" */
function monthUpcoming(data, today, n) {
  const g = monthGrid(today), end = isoOf(new Date(g.year, g.month + 1, 0)), out = [];
  (data.ranges || []).forEach(x => {
    if (x.to >= today && x.from <= end) out.push({ iso: x.from < today ? today : x.from, lab: mdOf(x.from) + (x.from < today ? '~' : ''), n: x.n, k: 0, red: !!x.red });
  });
  for (let iso = today; iso <= end; iso = addDays(iso, 1))
    cellNames(dayOf(data, iso)).forEach(o => out.push({ iso, lab: mdOf(iso), n: o.n, k: o.h ? 1 : o.c === 'due' ? 2 : 0, red: o.c === 'red' }));
  return out.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.k - b.k)).slice(0, n);
}

/* 그림: 작은 크기 = 숫자 달력(★ ! •), 중간 크기 = 숫자 달력 + 다가오는 날, 그 밖 = 칸마다 이름 */
function drawMonthWidget(ctx, T, W, H, data, today, fam) {
  if (fam === 'small') {
    const u = Math.max(0.8, Math.min(W / 158, H / 158, 1.3)), pad = Math.round(8 * u);
    drawMonth(ctx, T, u, pad, pad, W - pad * 2, H - pad * 2, data, today, { chips: MONTH_CHIPS.small, short: true });
    return;
  }
  if (fam === 'medium') {
    const u = Math.max(0.8, Math.min(W / 338, H / 158, 1.25)), pad = Math.round(10 * u), gap = Math.round(6 * u);
    const iw = W - pad * 2, ih = H - pad * 2, calW = Math.round((iw - gap) * 0.5);
    drawMonth(ctx, T, u, pad, pad, calW, ih, data, today, { mini: true });
    drawUpcoming(ctx, T, u, pad + calW + gap, pad, iw - calW - gap, ih, data, today);
    return;
  }
  drawMonthBig(ctx, T, W, H, data, today, fam);
}
/* 다가오는 날 카드 (중간 크기 오른쪽): 머리 "다가오는 날" · D-day 칩 하나, 그 아래 5줄 "12/25 성탄절" */
function drawUpcoming(ctx, T, u, X, Y, Wc, Hc, data, today) {
  convex(ctx, T, 'card', X, Y, Wc, Hc, Math.round(16 * u), { u });
  const ip = 10 * u, hs = 9.5 * u, hh = 20 * u, hy = Y + 3 * u;
  const lw = text(ctx, '다가오는 날', X + ip, hy + (hh - hs * 1.2) / 2, Wc * 0.5, hs, T.text2, { w: 's' });
  const dd = sortedDdays(data, today)[0];
  if (dd) {
    const cs = 8.5 * u, chh = 15 * u, label = dd.n + ' ' + ddLabel(dd.d);
    const cw = Math.min(tw(label, cs, 's') + chh * 0.95, Wc - ip * 2 - lw - 6 * u);
    if (cw > chh * 2) ddChip(ctx, T, X + Wc - ip - cw, hy + (hh - chh) / 2, cw, chh, label, dd.d, cs, u);
  }
  hline(ctx, X + ip, X + Wc - ip, hy + hh, T.line, 1); hline(ctx, X + ip, X + Wc - ip, hy + hh + 1, T.lineHi, 1);
  const N = 5, bTop = hy + hh + 1, lh = (Y + Hc - 6 * u - bTop) / N, fs = Math.min(11.5 * u, lh * 0.56);
  const list = monthUpcoming(data, today, N);
  for (let i = 1; i < N; i++) { hline(ctx, X + ip, X + Wc - ip, bTop + i * lh, T.line, 1); hline(ctx, X + ip, X + Wc - ip, bTop + i * lh + 1, T.lineHi, 1); }
  if (!list.length) textMid(ctx, '이번 달 남은 날이 없어요', X + ip, bTop + lh / 2, Wc - ip * 2, fs, T.text3, { w: 'm' });
  list.forEach((x, i) => {
    const cy = bTop + i * lh + lh / 2;
    const dw = textMid(ctx, x.lab, X + ip, cy, Wc * 0.4, fs, T.text, { w: 's' });
    const color = x.k === 1 || x.red ? T.sun : x.k === 2 ? T.due : T.spc;
    textMid(ctx, x.n, X + ip + dw + 6 * u, cy, Wc - ip * 2 - dw - 6 * u, fs, color, { w: 'm' });
  });
}
/* 큰 크기 · 아주 큰 크기 · 세로로 긴 크기: 머리 줄 · 요일 줄 · 볼록한 날짜 칸(주 수만큼 줄이 남은 높이를 나눠 갖는다) */
function drawMonthBig(ctx, T, W, H, data, today, fam) {
  const g = monthGrid(today), u = Math.max(0.8, Math.min(W / 338, H / 354, 1.25));
  const pad = Math.round(10 * u), gg = Math.round(4 * u), iw = W - pad * 2;
  // 머리: 2026년 12월 · 가까운 D-day 칩
  const hS = 15 * u, hH = 24 * u, hy = pad;
  const titleW = text(ctx, g.year + '년 ' + (g.month + 1) + '월', pad + 4 * u, hy + (hH - hS * 1.2) / 2, iw * 0.5, hS, T.text, { w: 'b' });
  const cs = 10 * u, chh = 20 * u, gc = 5 * u, room = iw - titleW - 14 * u, chips = [];
  let tot = 0;
  for (const x of sortedDdays(data, today).slice(0, MONTH_CHIPS[fam] || 3)) {
    const label = x.n + ' ' + ddLabel(x.d), cw = Math.min(tw(label, cs, 's') + chh * 0.95, room);
    if (chips.length && tot + gc + cw > room) break;
    tot += (chips.length ? gc : 0) + cw; chips.push([label, cw, x.d]);
  }
  let hx = pad + iw - tot;
  chips.forEach(c => { ddChip(ctx, T, hx, hy + (hH - chh) / 2, c[1], chh, c[0], c[2], cs, u); hx += c[1] + gc; });
  // 요일 줄
  const wdS = 9 * u, wdY = hy + hH + 3 * u, cw0 = (iw - gg * 6) / 7;
  for (let i = 0; i < 7; i++) text(ctx, WD[i], pad + i * (cw0 + gg), wdY, cw0, wdS, i === 0 ? T.sun : i === 6 ? T.sat : T.text2, { w: 's', align: 'c', nofit: true });
  // 날짜 칸
  const gy = wdY + wdS * 1.3 + 4 * u, rowH = (H - pad - gy - gg * (g.weeks - 1)) / g.weeks;
  const R = Math.min(10 * u, cw0 / 3.2, rowH / 3), cp = Math.max(3, 4 * u), inner = cw0 - cp * 2;
  const numS = Math.max(9 * u, Math.min(13 * u, rowH * 0.27)), mS = Math.max(7.5 * u, Math.min(9.5 * u, rowH * 0.17)), nmH = mS * 1.25;
  const bandH = Math.min(12 * u, mS * 1.4), ranges = data.ranges || [];
  for (let wk = 0; wk < g.weeks; wk++) {
    const y = gy + wk * (rowH + gg), rs = addDays(g.from, wk * 7), re = addDays(rs, 6), rowDates = [];
    for (let c = 0; c < 7; c++) rowDates.push(addDays(rs, c));
    // 이 줄에 걸친 기간: 같은 높이(차선)에 띠를 놓는다
    const lanes = [], laneOf = new Map();
    ranges.filter(x => x.from <= re && x.to >= rs)
      .sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : (a.to > b.to ? -1 : a.to < b.to ? 1 : 0))
      .forEach(x => { let L = 0; while (lanes[L] && lanes[L] >= x.from) L++; lanes[L] = x.to; laneOf.set(x, L); });
    const bandTop = y + cp + numS * 1.25;
    rowDates.forEach((iso, c) => {
      const x = pad + c * (cw0 + gg), d = fromISO(iso), day = dayOf(data, iso), m = calMarks(day);
      const inM = d.getMonth() === g.month, isToday = iso === today;
      if (inM || isToday) convex(ctx, T, 'cell', x, y, cw0, rowH, R, { u: u * 0.6, today: isToday });
      else fillRR(ctx, x, y, cw0, rowH, R, T.chip);                      // 다른 달 날짜: 납작하고 흐린 칸
      const red = m.hol || c === 0 || day.color === 'red';
      const col = day.color === 'spc' ? T.spc : red ? T.sun : c === 6 ? T.sat : T.text;
      const fade = cc => inM ? cc : [Array.isArray(cc) ? cc[0] : cc, 0.4];
      // 날짜 숫자, 그 옆 ★(특별한 날) · !(마감일)
      let mx = x + cp + text(ctx, String(d.getDate()), x + cp, y + cp, inner, numS, fade(col), { w: red ? 'b' : 's', nofit: true }) + 1.5 * u;
      const my = y + cp + (numS - mS) * 0.5;
      if (m.spc && x + cw0 - cp - mx >= mS) mx += text(ctx, '★', mx, my, x + cw0 - cp - mx, mS, fade(T.spc), { w: 'b', nofit: true }) + 1 * u;
      if (m.due && x + cw0 - cp - mx >= mS * 0.4) text(ctx, '!', mx, my, x + cw0 - cp - mx, mS, fade(T.due), { w: 'b', nofit: true });
      if (!inM) return;
      // 이름: 특별한 날 → 공휴일 → 마감일 (기간은 띠로), 맨 아래 남은 할 일 "•2"
      const left = m.left, bottom = y + rowH - cp - (left ? nmH : 0);
      let ny = bandTop + lanes.length * (bandH + 1.5 * u) + (lanes.length ? 1.5 * u : 1 * u);
      for (const o of cellNames(day)) {
        if (ny + nmH > bottom + 0.5) break;
        text(ctx, o.n, x + cp, ny, inner, mS, o.h || o.c === 'red' ? T.sun : o.c === 'due' ? T.due : T.spc, { w: 'm' });
        ny += nmH;
      }
      if (left) text(ctx, '•' + left, x + cp, y + rowH - cp - mS * 1.2, inner, mS, T.text2, { w: 's' });
    });
    // 기간 띠: 칸 사이 틈을 건너 이어지고, 시작과 끝만 둥글다. 이름은 줄마다 띠의 첫머리에
    ranges.forEach(x => {
      if (!laneOf.has(x)) return;
      const ci = rowDates.indexOf(x.from < rs ? rs : x.from), cj = rowDates.indexOf(x.to > re ? re : x.to);
      if (ci < 0 || cj < 0) return;
      const st = x.from >= rs, en = x.to <= re, by = bandTop + laneOf.get(x) * (bandH + 1.5 * u);
      if (by + bandH > y + rowH - 1) return;
      const bx0 = pad + ci * (cw0 + gg) + (st ? cp - 1 * u : (ci === 0 ? 1 : -gg / 2));
      const bx1 = pad + cj * (cw0 + gg) + cw0 - (en ? cp - 1 * u : (cj === 6 ? 1 : -gg / 2));
      const rad = bandH / 2;
      fillRR(ctx, bx0, by, bx1 - bx0, bandH, 0, x.red ? T.bandRed : T.band, [st ? rad : 0, en ? rad : 0, en ? rad : 0, st ? rad : 0]);
      text(ctx, x.n, bx0 + (st ? 4 : 3) * u, by + (bandH - mS * 0.95 * 1.2) / 2 + 0.3, bx1 - bx0 - 7 * u, mS * 0.95, x.red ? T.sun : T.spc, { w: 's' });
    });
  }
}

/* ---------- 안내 문구 (키 없음 · 연결 안 됨) ---------- */
function drawMessage(ctx, T, W, H, title, msg) {
  const u = Math.max(0.8, Math.min(H / 158, W / 158, 1.3)), pad = Math.round(11 * u);
  convex(ctx, T, 'card', pad, pad, W - pad * 2, H - pad * 2, 22 * u, { u });
  text(ctx, title, pad + 14 * u, pad + 13 * u, W - pad * 2 - 28 * u, fz(12) * u, T.text, { w: 's' });
  ctx.setFont(F(fz(11) * u)); ctx.setTextColor(C(T.text2)); ctx.setTextAlignedLeft();
  ctx.drawTextInRect(msg, Rc(pad + 14 * u, pad + 33 * u, W - pad * 2 - 28 * u, H - pad * 2 - 40 * u));
}

/* ================= 글자 위젯 (투명 홈 화면용, Parameter에 glass) =================
   그림(DrawContext · addImage · backgroundImage)을 전혀 쓰지 않고 addText · addStack만 쓴다.
   배경은 지정하지 않아서 아이폰의 투명 유리 질감이 그대로 보인다.
   투명·색조 모양에서는 색이 한 가지로 합쳐지므로 색이 아니라 굵기 · 크기 · 투명도 · 기호로 구분한다.
   모든 줄은 둥근 테두리 칸(addStack + borderWidth)이다. */
const GPAD = 10, GGAP = 4;
let G = null;
function glassStyle() {
  if (!G) G = {
    ink: Color.dynamic(new Color('#1C1C1E'), new Color('#FFFFFF')),
    // 테두리: 다크·투명·색조 모양에서는 흰색 0.6. 기본(밝은) 모양의 흰 바탕에서는 흰 테두리가 안 보이므로 회색 0.6
    // (색조 모양에서는 색이 테마 색으로 바뀌고 투명도 0.6만 남아서 어느 쪽이든 같은 굵기로 보인다)
    border: Color.dynamic(new Color('#8E8E93', 0.6), new Color('#FFFFFF', 0.6)),
    card: Color.dynamic(new Color('#8E8E93', 0.5), new Color('#FFFFFF', 0.5)),     // main glass 카드 테두리
    fill: a => Color.dynamic(new Color('#8E8E93', a), new Color('#FFFFFF', a))     // 흰색 반투명 칸 · 선
  };
  return G;
}
function gFont(size, w) {
  return w === 'b' ? Font.boldSystemFont(size) : w === 's' ? Font.semiboldSystemFont(size)
       : w === 'm' ? Font.mediumSystemFont(size) : Font.systemFont(size);
}
/* 글자 하나: 늘 한 줄, 넘치면 줄여서 맞춘다. dim = 흐린 글자(완료) */
function gText(st, s, size, o) {
  o = o || {};
  const t = st.addText(String(s));
  t.font = gFont(size, o.w);
  t.textColor = glassStyle().ink;
  t.textOpacity = o.dim ? 0.42 : (o.op || 1);
  t.lineLimit = 1;
  t.minimumScaleFactor = o.min || 0.5;
  return t;
}
/* 테두리 칸 하나 */
function gBox(parent, o) {
  o = o || {};
  const b = parent.addStack();
  b.borderWidth = o.bold ? 2 : 1;
  b.borderColor = glassStyle().border;
  b.cornerRadius = 10;
  const px = o.px != null ? o.px : 8;
  b.setPadding(4, px, 4, px);
  if (o.size) b.size = o.size;
  if (o.grow) {
    // 늘어나는 칸: 위아래 spacer가 남는 높이를 가져가서 위젯 칸 끝까지 채운다. 내용은 돌려주는 가로 스택에
    b.layoutVertically();
    b.addSpacer();
    const inn = b.addStack();
    inn.layoutHorizontally(); inn.centerAlignContent();
    b.addSpacer();
    return inn;
  }
  if (o.vertical) { b.layoutVertically(); b.centerAlignContent(); b.spacing = 1; }
  else { b.layoutHorizontally(); b.centerAlignContent(); }
  return b;
}
function glassBase() {
  const w = new ListWidget();          // 배경(backgroundColor · backgroundGradient · backgroundImage)은 일부러 비워 둔다
  w.setPadding(GPAD, GPAD, GPAD, GPAD);
  w.spacing = GGAP;
  return w;
}
function glassMessage(w, title, msg) {
  const b = gBox(w, {});
  gText(b, title, fz(13), { w: 'b' });
  b.addSpacer();
  const m = gBox(w, {});
  const t = m.addText(msg);
  t.font = Font.systemFont(fz(11)); t.textColor = glassStyle().ink; t.textOpacity = 0.8; t.minimumScaleFactor = 0.6;
  m.addSpacer();
  w.addSpacer();
}
const byTime = list => list.map((t, i) => ({ t, i })).sort((a, b) =>
  ((a.t.s != null) !== (b.t.s != null) ? (a.t.s != null ? -1 : 1) : ((a.t.s || 0) - (b.t.s || 0))) || (a.i - b.i)).map(o => o.t);

/* day glass 작은 크기: 날짜 줄 · 오늘 할 일(시간순). 남는 줄은 빈 테두리 칸으로 채워 위젯 높이를 꽉 채운다
   (o.noDday가 아니면 날짜 줄 아래 D-day 줄) */
function glassDayList(w, fam, data, today, o) {
  const sz = widgetSize(fam), small = fam === 'small', wide = fam === 'large' || fam === 'extraLarge' || fam === 'tall';
  const fs0 = small ? 11.5 : 12.5, fs = fz(fs0);
  const inner = (sz.h - GPAD * 2 - 2) * (FLEX ? 0.96 : 1), rowMin = fs0 * 1.25 + 8 + 3;
  // 줄 수: 지금 기준 줄 수의 약 70% (머리 줄 포함 3줄 이상), 남는 높이는 줄마다 나눠 위아래 여백으로
  const N = Math.max(3, rowsOf(Math.floor((inner + GGAP) / (rowMin + GGAP)))), rowH = (inner - GGAP * (N - 1)) / N;
  const rowSize = new Size(0, rowH);
  const day = dayOf(data, today), dt = fromISO(today);
  let used = 0;

  // 날짜 줄: 날짜 · 요일, 오른쪽에 특별한 날 · 공휴일 · 마감일 이름
  const head = gBox(w, { size: rowSize }); used++;
  gText(head, (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + WD[dt.getDay()] + (small ? '' : '요일'), fs + 1, { w: 'b', min: 0.7 });
  const names = (day.names || []).map(o => o.n).filter(Boolean);
  if (names.length) { head.addSpacer(8); gText(head, names.join(' · '), fs - 2, { w: 'm', op: 0.75 }); }
  head.addSpacer();

  // D-day 줄: 가장 가까운 한두 개 (큰 크기는 한 줄에 하나씩, 중간 크기는 한 줄에 둘)
  const dd = sortedDdays(data, today);
  if (dd.length && !(o && o.noDday)) {
    const ddItem = (row, x) => { gText(row, x.n, fs, { w: 'm' }); row.addSpacer(5); gText(row, ddLabel(x.d), fs, { w: 'b', min: 0.8 }); };
    if (wide) {
      dd.slice(0, 2).forEach(x => { const r = gBox(w, { size: rowSize }); used++; gText(r, x.n, fs, { w: 'm' }); r.addSpacer(); gText(r, ddLabel(x.d), fs, { w: 'b', min: 0.8 }); });
    } else {
      const r = gBox(w, { size: rowSize }); used++;
      ddItem(r, dd[0]);
      if (!small && dd[1]) { r.addSpacer(12); ddItem(r, dd[1]); }
      r.addSpacer();
    }
  }

  // 할 일: ○ 남은 일(진한 글자) · ✓ 완료(흐린 글자), 시간 있는 일은 "10:00 수학 문제"
  const tasks = byTime(day.tasks || []), room = Math.max(1, N - used);
  const show = tasks.length > room ? tasks.slice(0, room - 1) : tasks;
  for (let i = 0; i < room; i++) {
    const r = gBox(w, FLEX && i === room - 1 ? { grow: true } : { size: rowSize }), t = show[i];   // 크기를 모르면 마지막 줄이 늘어난다
    if (t) {
      const done = !!t.x, wt = done ? 'r' : 's';
      gText(r, done ? '✓' : '○', fs, { w: done ? 'r' : 'b', dim: done, min: 1 });
      r.addSpacer(6 * GAP_SCALE);
      if (t.s != null) { gText(r, clock(t.s), fs, { w: wt, dim: done, min: 0.8 }); r.addSpacer(6 * GAP_SCALE); }
      gText(r, t.t || '제목 없음', fs, { w: wt, dim: done });
    } else if (i === room - 1 && tasks.length > room) {
      gText(r, '+' + (tasks.length - show.length) + '개', fs, { w: 'm', op: 0.75 });
    } else if (i === 0 && !tasks.length) {
      gText(r, '오늘 할 일이 없어요', fs, { op: 0.6 });
    } else {
      gText(r, ' ', fs);                 // 빈 칸: 테두리만
    }
    r.addSpacer();
  }
}

/* ================= day glass: 앱의 하루 페이지처럼 =================
   맨 위 "12월 18일 금요일" · D-day 칩 최대 2개, 그 아래 오늘의 특별한 날 · 공휴일 · 마감일 이름 한 줄(있을 때만),
   그 아래 TASKS 카드(58%)와 TIME TABLE 카드(42%)를 같은 높이로 나란히.
   작은 크기: TIME TABLE 없이 날짜와 할 일 목록 · 중간 크기: 할 일 최대 5줄, TIME TABLE은 얇게(3시간마다 숫자, 블록 이름 없이).
   TIME TABLE은 줄 높이가 충분하면 매 시간 숫자와 블록 이름, 얇으면 3시간마다 숫자만(빈 줄은 스택 없이 높이만).
   지난번에 그리다 멈췄으면(lite) 늘 스택이 적은 쪽(빈 줄 합치기 · 할 일 사이 가로선 빼기).
   크기를 모르면(FLEX) 높이를 조금 작게 잡고, 두 카드가 늘어나 위젯 칸 끝까지 채운다. */
function glassDay(w, fam, data, today, lite) {
  if (fam === 'small') { glassDayList(w, fam, data, today, { noDday: true }); return; }
  const sz = widgetSize(fam), day = dayOf(data, today), tasks = day.tasks || [], med = fam === 'medium';
  const iw = Math.floor(sz.w - GPAD * 2) - 1, ih = Math.floor((sz.h - GPAD * 2) * (FLEX ? 0.96 : 1)) - 1;
  w.spacing = MAIN_GAP;
  // 머리: 날짜 · 요일, 오른쪽 D-day 칩 (중간 크기는 이름을 날짜 옆에 붙이고 이름 줄을 따로 두지 않는다)
  const headH = fz(med ? 16 : 18), nm = todayNames(day), nameLine = !med && nm.length > 0, nameH = fz(13);
  const hd = w.addStack();
  hd.size = new Size(iw, headH);
  hd.layoutHorizontally(); hd.centerAlignContent();
  hd.addSpacer(2);
  gText(hd, longDate(today), fz(med ? 12.5 : 14), { w: 'b', min: 0.7 });
  if (med && nm.length) { hd.addSpacer(6); gText(hd, nm.join(' · '), fz(9.5), { w: 'm', op: 0.75, min: 0.6 }); }
  hd.addSpacer();
  sortedDdays(data, today).slice(0, 2).forEach((x, i) => {
    if (i) hd.addSpacer(4);
    gChip(hd, x.n + ' ' + ddLabel(x.d), fz(med ? 8.5 : 9.5), x.d === 0, !med);
  });
  if (nameLine) {
    const nl = w.addStack();
    nl.size = new Size(iw, nameH);
    nl.layoutHorizontally(); nl.centerAlignContent();
    nl.addSpacer(2);
    gText(nl, nm.join(' · '), fz(10.5), { w: 'm', op: 0.75, min: 0.6 });
    nl.addSpacer();
  }
  // 아래: TASKS · TIME TABLE (같은 높이)
  const botH = ih - headH - MAIN_GAP - (nameLine ? nameH + MAIN_GAP : 0);
  const bottom = w.addStack();
  bottom.layoutHorizontally();
  bottom.spacing = MAIN_GAP;
  bottom.size = new Size(iw, FLEX ? 0 : botH);
  const tkW = Math.floor((iw - MAIN_GAP) * (med ? 0.64 : 0.58)), ttW = iw - MAIN_GAP - tkW;
  if (med) glassTasks(bottom, tkW, botH, tasks, lite, { rows: 5, fs: 11 });
  else glassTasks(bottom, tkW, botH, tasks, lite, fam === 'tall' ? { minRows: 12, rowMin: 18, fs: 12.5, grow: FLEX } : { rowMin: 17, fs: 11.5, grow: FLEX });
  // 한 시간 줄 높이: 카드 여백 7 × 2 · "TIME TABLE" 줄 · 틈 2를 뺀 높이 ÷ 줄 수
  const rowH = (botH - 14 - fz(11) - 2) / timeSlots(tasks).rows;
  if (med || lite || rowH < fz(8.5)) glassTimeTable(bottom, ttW, botH, tasks, FLEX);   // 얇다: 3시간마다 숫자, 빈 줄은 높이만
  else glassTimeRows(bottom, ttW, botH, tasks, FLEX, { names: rowH >= fz(10) });
}

/* week glass: 오늘부터 8일. 중간 크기는 8칸 한 줄, 작은·큰 크기는 4칸씩 두 줄. 오늘 칸은 테두리 2 */
function glassWeek(w, fam, data, today) {
  const sz = widgetSize(fam), two = fam === 'small' || fam === 'large' || fam === 'tall';
  const cols = two ? 4 : 8, rows = two ? 2 : 1;
  const iw = sz.w - GPAD * 2 - 2, ih = sz.h - GPAD * 2 - 2;
  const cw = (iw - GGAP * (cols - 1)) / cols, chh = (ih - GGAP * (rows - 1)) / rows;
  // 글자 배율: 칸 폭 기준 × FONT_SCALE, 칸 높이(요일 11 · 날짜 17 · 이름 9 · 남은 일 11 → 48 × 1.2, 위아래 여백 8, 줄 사이 1 × 4)를 넘지 않게
  const k0 = Math.max(0.75, Math.min(1.4, cw / 40)), k = FLEX ? k0 * FONT_SCALE : Math.min(k0 * FONT_SCALE, (chh - 12.5) / (48 * 1.2));
  for (let r = 0; r < rows; r++) {
    const line = w.addStack();
    line.layoutHorizontally();
    line.spacing = GGAP;
    for (let c = 0; c < cols; c++) {
      const iso = addDays(today, r * cols + c), d = fromISO(iso), day = dayOf(data, iso), isToday = iso === today;
      // 크기를 모르면 높이를 정하지 않는다: 칸 안의 spacer로 늘어나 두 줄이 위젯 높이를 나눠 갖는다
      const box = gBox(line, { size: new Size(cw, FLEX ? 0 : chh), vertical: true, bold: isToday, px: 3 });
      gText(box, WD[d.getDay()], 11 * k, { w: isToday ? 'b' : 'm', op: isToday ? 1 : 0.75 });
      gText(box, String(d.getDate()), 17 * k, { w: isToday ? 'b' : 's' });
      const names = (day.names || []).map(o => o.n).filter(Boolean);
      gText(box, names.length ? names.join(' · ') : ' ', 9 * k, { w: 'm', op: 0.85 });
      box.addSpacer();
      const tasks = day.tasks || [], left = tasks.filter(t => !t.x).length;
      if (left) gText(box, '○' + left, 11 * k, { w: 'b' });
      else gText(box, tasks.length ? '✓' : ' ', 11 * k, { dim: true });
    }
  }
}

/* dday glass: 가까운 순서. 가장 가까운 것은 크게, 테두리 2 */
function glassDday(w, fam, data, today) {
  const sz = widgetSize(fam), list = sortedDdays(data, today);
  if (!list.length) { glassMessage(w, 'D-day', '표시할 D-day가 없어요'); return; }
  const small = fam === 'small', fs = fz(small ? 12 : 13), big = fz(small ? 22 : 26);
  const inner = (sz.h - GPAD * 2 - 2) * (FLEX ? 0.96 : 1), heroH = Math.round(big * 1.25 + 12), rowH = Math.round(fs * 1.25 + 11);
  const n = Math.max(0, Math.floor((inner - heroH) / (rowH + GGAP)));
  const h0 = list[0], d0 = fromISO(h0.date);
  const hero = gBox(w, { size: new Size(0, heroH), bold: true, px: 10 });
  const v = hero.addStack(); v.layoutVertically();
  gText(v, h0.n, fs + 1, { w: 's' });
  gText(v, (d0.getMonth() + 1) + '월 ' + d0.getDate() + '일 ' + WD[d0.getDay()], fs - 3, { op: 0.7 });
  hero.addSpacer(6);
  gText(hero, ddLabel(h0.d), big, { w: 'b', min: 0.6 });
  if (FLEX) {
    // 크기를 모르면: 남는 줄은 빈 테두리 칸으로 채우고 마지막 줄이 늘어나 위젯 칸 끝까지
    const rest = list.slice(1, 1 + n), total = Math.max(1, n);
    for (let i = 0; i < total; i++) {
      const x = rest[i], r = gBox(w, i === total - 1 ? { grow: true } : { size: new Size(0, rowH) });
      if (x) { gText(r, x.n, fs, { w: 'm' }); r.addSpacer(); gText(r, ddLabel(x.d), fs, { w: 'b', min: 0.8 }); }
      else { gText(r, ' ', fs); r.addSpacer(); }
    }
    return;
  }
  list.slice(1, 1 + n).forEach(x => {
    const r = gBox(w, { size: new Size(0, rowH) });
    gText(r, x.n, fs, { w: 'm' });
    r.addSpacer(6);
    gText(r, ddLabel(x.d), fs, { w: 'b', min: 0.8 });
  });
  w.addSpacer();
}

/* ================= main glass: 메인 글자 위젯 (큰 크기) =================
   위쪽 절반: 이번 달 달력, 아래쪽 절반: TASKS(58%) · TIME TABLE(42%). addStack · addText만 쓴다.
   스택 수를 줄이려고: 달력 칸은 오늘만 테두리, 타임테이블의 빈 칸 · 빈 줄은 스택 대신 고정 길이 spacer,
   한 줄 안에서 이어지는 같은 할 일은 스택 하나. 지난번에 그리다 멈췄으면(lite) 할 일 사이 가로선도 뺀다. */
const MAIN_GAP = 6;
function gCard(parent, w, h, pad) {
  const c = parent.addStack();
  c.size = new Size(w, h);
  c.layoutVertically();
  c.cornerRadius = 16;
  c.borderWidth = 1;
  c.borderColor = glassStyle().card;
  c.setPadding(pad, pad, pad, pad);
  return c;
}
function glassMain(w, fam, data, today, lite) {
  const sz = widgetSize(fam);
  const iw = Math.floor(sz.w - GPAD * 2) - 1, ih = Math.floor(sz.h - GPAD * 2) - 1;
  const topH = Math.floor((ih - MAIN_GAP) / 2), botH = ih - MAIN_GAP - topH;
  w.spacing = MAIN_GAP;
  glassCalendar(w, iw, topH, data, today);
  const bottom = w.addStack();
  bottom.layoutHorizontally();
  bottom.spacing = MAIN_GAP;
  bottom.size = new Size(iw, botH);
  const tkW = Math.floor((iw - MAIN_GAP) * 0.58), ttW = iw - MAIN_GAP - tkW;
  const day = dayOf(data, today);
  glassTasks(bottom, tkW, botH, day.tasks || [], lite);
  glassTimeTable(bottom, ttW, botH, day.tasks || []);
}
/* 작은 크기: 오늘 날짜 · 요일, 남은 할 일 개수(가운데 칸이 늘어나 높이를 채운다), 가장 가까운 할 일 두 개 */
function glassMainSmall(w, data, today) {
  const S = glassStyle(), day = dayOf(data, today), dt = fromISO(today), left = calMarks(day).left, near = nearTasks(data, today, 2);
  const sz = widgetSize('small'), hS = fz(14), rS = fz(11);
  const head = gBox(w, {});
  gText(head, (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일', hS, { w: 'b', min: 0.7 });
  head.addSpacer(4);
  gText(head, WD[dt.getDay()] + '요일', fz(11), { w: 'm', op: 0.75, min: 0.7 });
  head.addSpacer();
  // 가운데 칸: "남은 할 일 · 3개"를 한 줄에. 숫자 크기는 남는 높이에 맞춘다 (머리 칸 · 할 일 두 칸 · 틈을 뺀 높이)
  const midH = sz.h - GPAD * 2 - (8 + hS * 1.2) - 2 * (8 + rS * 1.2) - GGAP * 3;
  const nS = Math.max(14, Math.min(fz(26), (midH - 9) / 1.2));
  const mid = w.addStack();
  mid.layoutHorizontally(); mid.bottomAlignContent();
  mid.borderWidth = 1; mid.borderColor = S.border; mid.cornerRadius = 10; mid.setPadding(5, 8, 4, 8);
  gText(mid, '남은 할 일', fz(9.5), { w: 'm', op: 0.7, min: 0.8 });
  mid.addSpacer();
  gText(mid, String(left), nS, { w: 'b', min: 0.6 });
  mid.addSpacer(3);
  gText(mid, '개', fz(12), { w: 'm', op: 0.8 });
  for (let i = 0; i < 2; i++) {
    const r = gBox(w, {}), x = near[i];
    if (x) { gText(r, '○', rS, { w: 'b', min: 1 }); r.addSpacer(4 * GAP_SCALE); gText(r, nearLabel(x, today), rS, { w: 's', min: 0.7 }); }
    else gText(r, i === 0 ? '남은 할 일이 없어요' : ' ', rS, { op: 0.6 });
    r.addSpacer();
  }
}
/* 중간 크기: 왼쪽 이번 달 달력(숫자만), 오른쪽 오늘 할 일 최대 5개 */
function glassMainMedium(w, data, today, lite) {
  const sz = widgetSize('medium');
  const iw = Math.floor(sz.w - GPAD * 2) - 1, ih = Math.floor(sz.h - GPAD * 2) - 1;
  const row = w.addStack();
  row.layoutHorizontally();
  row.spacing = MAIN_GAP;
  row.size = new Size(iw, ih);
  const calW = Math.floor((iw - MAIN_GAP) * 0.48), tkW = iw - MAIN_GAP - calW;
  glassCalendar(row, calW, ih, data, today, { mini: true });
  glassTasks(row, tkW, ih, dayOf(data, today).tasks || [], lite, { rows: 5, fs: 11 });
}
/* 세로로 긴 크기: "2026년 12월" · D-day 칩 3개 / 달력(칸마다 이름 줄) = 위 45%,
   오늘 날짜 줄, 아래 약 50% TASKS(12줄 이상, 큰 글자) · TIME TABLE(매 시간 숫자, 블록 안에 할 일 이름).
   크기를 정확히 모르면(FLEX) 높이를 조금 작게 잡고, 아래 두 카드가 늘어나 위젯 칸 끝까지 채운다. */
function glassMainTall(w, data, today, lite) {
  const S = glassStyle(), sz = widgetSize('tall'), g = monthGrid(today), day = dayOf(data, today);
  const iw = Math.floor(sz.w - GPAD * 2) - 1, ih = Math.floor((sz.h - GPAD * 2) * (FLEX ? 0.96 : 1)) - 1;
  w.spacing = MAIN_GAP;
  const headH = 18, todayH = fz(17);
  const calH = Math.round(ih * 0.45) - headH - MAIN_GAP;
  const botH = ih - headH - calH - todayH - MAIN_GAP * 3;
  // 머리: 2026년 12월 · 가까운 D-day 칩 최대 3개
  const hd = w.addStack();
  hd.size = new Size(iw, headH);
  hd.layoutHorizontally(); hd.centerAlignContent();
  hd.addSpacer(2);
  gText(hd, g.year + '년 ' + (g.month + 1) + '월', 14, { w: 'b', min: 0.7 });
  hd.addSpacer();
  sortedDdays(data, today).slice(0, 3).forEach((x, i) => {
    if (i) hd.addSpacer(4);
    const chip = hd.addStack();
    chip.borderWidth = x.d === 0 ? 2 : 1; chip.borderColor = S.card; chip.cornerRadius = 8; chip.setPadding(1, 6, 1, 6);
    gText(chip, x.n + ' ' + ddLabel(x.d), 9.5, { w: 's', min: 0.6 });
  });
  // 달력
  glassCalendar(w, iw, calH, data, today, { names: true, noHead: true, lite });
  // 오늘 날짜 제목 한 줄과 오늘의 이름들
  const tl = w.addStack();
  tl.size = new Size(iw, todayH);
  tl.layoutHorizontally(); tl.centerAlignContent();
  tl.addSpacer(2);
  gText(tl, longDate(today), fz(12.5), { w: 'b', min: 0.8 });
  const nm = todayNames(day);
  if (nm.length) { tl.addSpacer(8); gText(tl, nm.join(' · '), fz(10.5), { w: 'm', op: 0.75, min: 0.6 }); }
  tl.addSpacer();
  // 아래: TASKS · TIME TABLE
  const bottom = w.addStack();
  bottom.layoutHorizontally();
  bottom.spacing = MAIN_GAP;
  bottom.size = new Size(iw, FLEX ? 0 : botH);
  const tkW = Math.floor((iw - MAIN_GAP) * 0.58), ttW = iw - MAIN_GAP - tkW, tasks = day.tasks || [];
  glassTasks(bottom, tkW, botH, tasks, lite, { minRows: 12, rowMin: 18, fs: 12.5, grow: FLEX });
  if (lite) glassTimeTable(bottom, ttW, botH, tasks, FLEX);       // 지난번에 그리다 멈췄으면 스택이 적은 쪽으로
  else glassTimeRows(bottom, ttW, botH, tasks, FLEX);
}
/* 이번 달 달력 카드 (글자). o.mini: 숫자만(중간 크기) · o.names: 칸마다 이름 줄(세로로 긴 크기) · o.noHead: 머리 줄 없이 */
function glassCalendar(parent, W, H, data, today, o) {
  o = o || {};
  const S = glassStyle(), P = 6, g = monthGrid(today);
  const cal = gCard(parent, W, H, P);
  cal.centerAlignContent();
  const cw = Math.floor((W - P * 2) / 7), rw = cw * 7;
  const headH = o.noHead ? 0 : o.mini ? 14 : 17, wdH = o.mini ? 10 : 11, gapH = o.noHead ? 0 : 1;
  if (!o.noHead) {
    // 머리: 2026년 12월 · 가장 가까운 D-day 칩 (중간 크기는 "12월"만)
    const hd = cal.addStack();
    hd.size = new Size(rw, headH);
    hd.layoutHorizontally(); hd.centerAlignContent();
    hd.addSpacer(2);
    gText(hd, o.mini ? (g.month + 1) + '월' : g.year + '년 ' + (g.month + 1) + '월', o.mini ? 11 : 12.5, { w: 'b', min: 0.7 });
    hd.addSpacer();
    const dd = o.mini ? null : sortedDdays(data, today)[0];
    if (dd) {
      const chip = hd.addStack();
      chip.borderWidth = 1; chip.borderColor = S.card; chip.cornerRadius = 8; chip.setPadding(1, 6, 1, 6);
      gText(chip, dd.n + ' ' + ddLabel(dd.d), 9.5, { w: 's', min: 0.6 });
    }
    cal.addSpacer(gapH);
  }
  // 요일 줄
  const wr = cal.addStack();
  wr.layoutHorizontally();
  for (let i = 0; i < 7; i++) {
    const c = wr.addStack();
    c.size = new Size(cw, wdH); c.centerAlignContent();
    gText(c, WD[i], o.mini ? 8 : 8.5, { w: i === 0 ? 'b' : 'm', op: 0.7, min: 0.6 });
  }
  // 날짜 줄: 남은 높이를 주 수로 나눠 꽉 채운다
  const rowH = Math.floor((H - P * 2 - headH - gapH - wdH) / g.weeks * 10) / 10;
  const numS = o.names ? Math.min(11, rowH * 0.36) : Math.min(11.5, rowH * 0.56), mS = o.names ? Math.max(6.5, Math.min(8, rowH * 0.23)) : Math.max(6, Math.min(8, rowH * 0.36));
  const nl = o.names ? Math.max(0, Math.min(3, Math.floor((rowH - 3 - numS * 1.25) / (mS * 1.22)))) : 0;
  for (let wk = 0; wk < g.weeks; wk++) {
    const row = cal.addStack();
    row.layoutHorizontally();
    for (let c = 0; c < 7; c++) {
      const iso = addDays(g.from, wk * 7 + c), d = fromISO(iso), day = dayOf(data, iso), m = calMarks(day);
      const inM = d.getMonth() === g.month, isToday = iso === today;
      const cell = row.addStack();
      cell.size = new Size(cw, rowH);
      if (isToday) {
        cell.borderWidth = 2; cell.borderColor = S.border; cell.cornerRadius = 8; cell.backgroundColor = S.fill(0.35);
      } else if (rangeAt(data, iso)) {
        cell.backgroundColor = S.fill(0.25);
      }
      const red = m.hol || c === 0 || day.color === 'red';
      const op = inM ? 1 : 0.35;
      if (o.names) {
        // 윗줄: 날짜 숫자 · "•2"(남은 할 일), 그 아래 특별한 날 → 공휴일 → 마감일 이름 한 줄씩 (넘치면 …)
        cell.layoutVertically();
        cell.setPadding(2, 3, 1, 2);
        if (o.lite) gText(cell, String(d.getDate()) + (inM && m.left ? ' •' + m.left : ''), numS, { w: red ? 'b' : 'r', op, min: 0.6 });
        else {
          const top = cell.addStack();
          top.layoutHorizontally(); top.centerAlignContent();
          gText(top, String(d.getDate()), numS, { w: red ? 'b' : 'r', op, min: 0.6 });
          top.addSpacer();
          if (inM && m.left) gText(top, '•' + m.left, mS, { w: 's', op: 0.8, min: 0.7 });
        }
        if (inM && nl) {
          const list = cellNames(day);
          list.slice(0, nl).forEach((x, k) => {
            const s = k === nl - 1 && list.length > nl ? x.n + '…' : x.n;
            gText(cell, s, mS, { w: x.h ? 's' : 'r', op: x.c === 'due' && !x.h ? 0.75 : 0.95, min: 1 });   // min 1: 줄이지 않고 … 로 자른다
          });
        }
        cell.addSpacer();
        continue;
      }
      cell.layoutHorizontally(); cell.centerAlignContent();
      gText(cell, String(d.getDate()), numS, { w: red ? 'b' : 'r', op, min: 0.6 });
      const mk = o.mini ? '' : (m.spc ? '★' : '') + (m.due ? '!' : '') + (m.left ? '•' : '');
      if (mk) { cell.addSpacer(1); gText(cell, mk, mS, { w: 'b', op: inM ? 0.9 : 0.35, min: 0.5 }); }
    }
  }
}
/* TASKS 카드. o.rows: 줄 수 고정 · o.minRows: 최소 줄 수 · o.rowMin: 한 줄 최소 높이 · o.fs: 글자 크기 · o.grow: 카드가 늘어나 남는 높이를 채운다 */
function glassTasks(parent, W, H, tasks, lite, o) {
  o = o || {};
  const S = glassStyle(), P = 7, card = gCard(parent, W, o.grow ? 0 : H, P);
  const iw = W - P * 2, ih = H - P * 2, labH = fz(11);
  const lab = card.addStack();
  lab.size = new Size(iw, labH); lab.layoutHorizontally(); lab.centerAlignContent();
  gText(lab, 'TASKS', fz(7.5), { w: 's', op: 0.7, min: 1 });
  lab.addSpacer();
  card.addSpacer(2);
  const avail = ih - labH - 2, lineH = lite ? 0 : 1, rowMin = o.rowMin || 15;
  // 줄 수: rows · minRows · rowMin은 지금 기준 값이고 약 70%로 줄인다 (그림 위젯의 TASKS와 같은 규칙)
  const N = o.rows ? rowsOf(o.rows) : Math.max(rowsOf(o.minRows || 2), rowsIn(avail + lineH, rowMin + lineH));
  const rowH = Math.floor((avail - lineH * (N - 1)) / N * 10) / 10, fs = Math.min(fz(o.fs || 10.5), rowH * ROW_FILL);
  const show = tasks.length > N ? tasks.slice(0, N - 1) : tasks;
  for (let i = 0; i < N; i++) {
    if (i > 0 && lineH) {
      const ln = card.addStack();
      ln.size = new Size(iw, 1); ln.backgroundColor = S.fill(0.35);
      ln.addSpacer();
    }
    const r = card.addStack();
    r.size = new Size(iw, rowH);
    r.layoutHorizontally(); r.centerAlignContent();
    const t = show[i];
    if (t) {
      const done = !!t.x;
      gText(r, t.t || '제목 없음', fs, { w: done ? 'r' : 's', dim: done });
      r.addSpacer(4 * GAP_SCALE);
      r.addSpacer();
      if (t.s != null) { gText(r, clock(t.s), fs * TIME_K, { w: 'm', dim: done, op: 0.75, min: 0.8 }); r.addSpacer(4 * GAP_SCALE); }
      gText(r, done ? '✓' : '○', fs, { w: done ? 'r' : 'b', dim: done, min: 1 });
    } else if (i === N - 1 && tasks.length > N) {
      gText(r, '+' + (tasks.length - show.length) + '개', fs, { w: 'm', op: 0.75 });
      r.addSpacer();
    } else {
      r.addSpacer();                        // 빈 줄: 높이만 맞춘다
    }
  }
  if (o.grow) card.addSpacer();
}
function glassTimeTable(parent, W, H, tasks, grow) {
  const S = glassStyle(), P = 7, card = gCard(parent, W, grow ? 0 : H, P);
  const iw = W - P * 2, ih = H - P * 2, labH = fz(11);
  const lab = card.addStack();
  lab.size = new Size(iw, labH); lab.layoutHorizontally(); lab.centerAlignContent();
  lab.addSpacer();
  gText(lab, 'TIME TABLE', fz(7.5), { w: 's', op: 0.7, min: 0.8 });
  card.addSpacer(2);
  // 오전 6시부터 자정까지 18줄. 자정 이후 일정이 있는 날만 그 시간까지 (최대 오전 6시)
  const FROM = 6 * 60, plStart = s => s < FROM ? s + 1440 : s;
  const timed = tasks.filter(t => t.s != null);
  let TO = 24 * 60;
  timed.forEach(t => { TO = Math.max(TO, Math.min(30 * 60, Math.ceil((plStart(t.s) + (t.e - t.s)) / 60) * 60)); });
  const rows = (TO - FROM) / 60, bodyH = ih - labH - 2, rowH = bodyH / rows;
  const hrW = fz(12), gw = iw - hrW - 3, cellW = gw / 6;          // 시간 숫자 칸 · 틈 1 · 세로선 1 · 틈 1 · 칸들
  const body = card.addStack();
  body.layoutHorizontally();
  body.size = new Size(iw, bodyH);
  // 시간 숫자: 6 · 9 · 12 · 3 · 6 · 9시에만 (줄이 얇아서 매 시간 적으면 겹친다)
  const hc = body.addStack();
  hc.layoutVertically();
  hc.size = new Size(hrW, bodyH);
  let y = 0;
  for (let r = 0; r < rows; r++) {
    if ((FROM / 60 + r) % 3) continue;
    const top = r * rowH - rowH * 0.5, hgt = rowH * 2;      // 줄보다 조금 넉넉한 칸에 가운데 맞춤
    const t0 = Math.max(0, top);
    if (t0 > y) hc.addSpacer(t0 - y);
    const s = hc.addStack();
    const h2 = Math.min(hgt - (t0 - top), bodyH - t0);
    s.size = new Size(hrW, h2); s.centerAlignContent();
    gText(s, String(((FROM / 60 + r) % 12) || 12), Math.min(fz(7.5), rowH * 1.1), { w: 'm', op: 0.7, min: 0.5 });
    y = t0 + h2;
  }
  hc.addSpacer();
  body.addSpacer(1);
  const dv = body.addStack();
  dv.size = new Size(1, bodyH); dv.backgroundColor = S.fill(0.35);
  dv.addSpacer();
  body.addSpacer(1);
  // 10분 칸마다 어느 할 일인지 (겹치면 먼저 오는 일)
  const slot = [];
  timed.forEach((t, j) => {
    let s = plStart(t.s), e = s + (t.e - t.s);
    s = Math.max(FROM, Math.floor(s / 10) * 10); e = Math.min(TO, Math.ceil(e / 10) * 10);
    for (let m = s; m < e; m += 10) { const k = (m - FROM) / 10; if (slot[k] == null) slot[k] = j; }
  });
  const grid = body.addStack();
  grid.layoutVertically();
  grid.size = new Size(gw, bodyH);
  let empty = 0;
  const flush = () => { if (empty) { grid.addSpacer(empty * rowH); empty = 0; } };
  for (let r = 0; r < rows; r++) {
    const cells = [0, 1, 2, 3, 4, 5].map(c => slot[r * 6 + c]);
    if (cells.every(v => v == null)) { empty++; continue; }   // 빈 줄: 스택 없이 높이만
    flush();
    const rs = grid.addStack();
    rs.layoutHorizontally(); rs.centerAlignContent();
    rs.size = new Size(gw, rowH);
    for (let c = 0; c < 6;) {
      let n = 1;
      while (c + n < 6 && cells[c + n] === cells[c]) n++;
      if (cells[c] == null) rs.addSpacer(n * cellW);
      else {
        const b = rs.addStack();                               // 이어지는 같은 할 일은 스택 하나
        b.size = new Size(Math.max(1, n * cellW - 1), Math.max(1, rowH - 0.6));
        b.backgroundColor = S.fill(ALPHA[cells[c] % 3]);
        b.cornerRadius = Math.min(2, rowH / 3);
        b.addSpacer();
        rs.addSpacer(1);
      }
      c += n;
    }
  }
  flush();
  if (grow) card.addSpacer();
}
const ALPHA = [0.30, 0.45, 0.60];     // 타임테이블 블록 투명도 (할 일마다 돌아가며)
/* 10분 칸마다 어느 할 일인지 (겹치면 먼저 오는 일). 돌려주는 값: { FROM, TO, rows, timed, slot } */
function timeSlots(tasks) {
  const FROM = 6 * 60, plStart = s => s < FROM ? s + 1440 : s;
  const timed = tasks.filter(t => t.s != null);
  let TO = 24 * 60;
  timed.forEach(t => { TO = Math.max(TO, Math.min(30 * 60, Math.ceil((plStart(t.s) + (t.e - t.s)) / 60) * 60)); });
  const slot = [];
  timed.forEach((t, j) => {
    let s = plStart(t.s), e = s + (t.e - t.s);
    s = Math.max(FROM, Math.floor(s / 10) * 10); e = Math.min(TO, Math.ceil(e / 10) * 10);
    for (let m = s; m < e; m += 10) { const k = (m - FROM) / 10; if (slot[k] == null) slot[k] = j; }
  });
  return { FROM, TO, rows: (TO - FROM) / 60, timed, slot };
}
/* TIME TABLE (세로로 긴 크기): 한 줄 = 한 시간, 줄마다 시간 숫자를 다 적고, 블록이 시작하는 곳에 할 일 이름 */
function glassTimeRows(parent, W, H, tasks, grow, o) {
  o = o || {};      // names: false면 블록 이름 없이
  const S = glassStyle(), P = 7, card = gCard(parent, W, grow ? 0 : H, P);
  const iw = W - P * 2, ih = H - P * 2, labH = fz(11);
  const lab = card.addStack();
  lab.size = new Size(iw, labH); lab.layoutHorizontally(); lab.centerAlignContent();
  lab.addSpacer();
  gText(lab, 'TIME TABLE', fz(7.5), { w: 's', op: 0.7, min: 0.8 });
  card.addSpacer(2);
  const ts = timeSlots(tasks), rows = ts.rows, bodyH = ih - labH - 2, rowH = Math.floor(bodyH / rows * 10) / 10;
  const hrW = fz(13), gw = iw - hrW - 3, cellW = gw / 6, ns = Math.max(6, Math.min(fz(8), rowH * 0.62)), named = {};
  for (let r = 0; r < rows; r++) {
    const rs = card.addStack();
    rs.layoutHorizontally(); rs.centerAlignContent();
    rs.size = new Size(iw, rowH);
    const hc = rs.addStack();
    hc.size = new Size(hrW, rowH); hc.centerAlignContent();
    gText(hc, String(((ts.FROM / 60 + r) % 12) || 12), Math.min(fz(8), rowH * 0.68), { w: 'm', op: 0.7, min: 0.6 });
    rs.addSpacer(3);
    const cells = [0, 1, 2, 3, 4, 5].map(c => ts.slot[r * 6 + c]);
    if (cells.every(v => v == null)) { rs.addSpacer(); continue; }
    for (let c = 0; c < 6;) {
      let n = 1;
      while (c + n < 6 && cells[c + n] === cells[c]) n++;
      if (cells[c] == null) rs.addSpacer(n * cellW);
      else {
        const j = cells[c], t = ts.timed[j], b = rs.addStack();                // 이어지는 같은 할 일은 스택 하나
        b.size = new Size(Math.max(1, n * cellW - 1), Math.max(1, rowH - 0.6));
        b.backgroundColor = S.fill(ALPHA[j % 3]);
        b.cornerRadius = Math.min(3, rowH / 3);
        b.layoutHorizontally(); b.centerAlignContent();
        if (o.names !== false && !named[j] && n * cellW >= 9) {                                      // 이름은 처음 보이는 블록에 한 번
          named[j] = true;
          b.setPadding(0, 2, 0, 1);
          gText(b, t.t || '제목 없음', ns, { w: 's', dim: !!t.x, min: 1 });
        }
        b.addSpacer();
        rs.addSpacer(1);
      }
      c += n;
    }
  }
  if (grow) card.addSpacer();
}

/* ================= month glass: 달력만 나오는 글자 위젯 =================
   작은 크기: 숫자 달력(★ ! •) · 중간 크기: 숫자 달력 + 다가오는 날 5줄 · 그 밖: 칸마다 이름.
   달력 전체는 main glass와 같은 둥근 테두리 카드. 오늘 칸만 테두리 2 + 반투명 배경, 기간은 칸 배경 0.25.
   크기를 모르면(FLEX) 칸 높이를 정하지 않고 칸 안의 spacer로 늘어나 위젯 칸을 꽉 채운다.
   지난번에 그리다 멈췄으면(lite) 칸마다 이름을 한 줄까지만, 다가오는 날의 가로선도 뺀다. */
function gChip(parent, label, size, bold, wide) {
  const chip = parent.addStack();
  chip.borderWidth = bold ? 2 : 1; chip.borderColor = glassStyle().card; chip.cornerRadius = 8;
  chip.setPadding(1, wide ? 6 : 4, 1, wide ? 6 : 4);
  gText(chip, label, size, { w: 's', min: 0.5 });
}
function glassMonth(w, fam, data, today, lite) {
  const sz = widgetSize(fam);
  const iw = Math.floor(sz.w - GPAD * 2) - 1, ih = Math.floor((sz.h - GPAD * 2) * (FLEX ? 0.96 : 1)) - 1;
  if (fam === 'medium') {
    const row = w.addStack();
    row.layoutHorizontally();
    row.spacing = MAIN_GAP;
    row.size = new Size(iw, ih);
    const calW = Math.floor((iw - MAIN_GAP) * 0.5);
    glassMonthCard(row, calW, ih, data, today, { mode: 'mini' });
    glassUpcoming(row, iw - MAIN_GAP - calW, ih, data, today, lite);
    return;
  }
  glassMonthCard(w, iw, ih, data, today, { mode: fam === 'small' ? 'marks' : 'names', chips: MONTH_CHIPS[fam] || 3, lite, grow: FLEX });
}
/* 달력 카드. o.mode: mini(숫자만) · marks(숫자 아래 ★ ! •) · names(칸마다 이름) · o.chips: D-day 칩 개수 · o.grow: 칸이 늘어난다 */
function glassMonthCard(parent, W, H, data, today, o) {
  const S = glassStyle(), P = 6, g = monthGrid(today), big = o.mode === 'names';
  const cal = gCard(parent, W, o.grow ? 0 : H, P);
  const cw = Math.floor((W - P * 2) / 7), rw = cw * 7;
  const headH = big ? 18 : 14, wdH = big ? 12 : 10;
  // 머리: 왼쪽 "2026년 12월"(작은 달력은 "12월"), 오른쪽 가까운 D-day 칩
  const hd = cal.addStack();
  hd.size = new Size(rw, headH);
  hd.layoutHorizontally(); hd.centerAlignContent();
  hd.addSpacer(2);
  gText(hd, big ? g.year + '년 ' + (g.month + 1) + '월' : (g.month + 1) + '월', big ? 14 : 11.5, { w: 'b', min: 0.7 });
  hd.addSpacer();
  sortedDdays(data, today).slice(0, o.chips || 0).forEach((x, i) => {
    if (i) hd.addSpacer(4);
    gChip(hd, x.n + ' ' + ddLabel(x.d), big ? 9.5 : 8, x.d === 0, big);
  });
  cal.addSpacer(1);
  // 요일 줄
  const wr = cal.addStack();
  wr.layoutHorizontally();
  for (let i = 0; i < 7; i++) {
    const c = wr.addStack();
    c.size = new Size(cw, wdH); c.centerAlignContent();
    gText(c, WD[i], big ? 9 : 8, { w: i === 0 ? 'b' : 'm', op: 0.7, min: 0.6 });
  }
  // 날짜 줄: 남은 높이를 주 수로 나눠 꽉 채운다
  const rowH = Math.floor((H - P * 2 - headH - 1 - wdH) / g.weeks * 10) / 10;
  const numS = big ? Math.max(8, Math.min(12, rowH * 0.27)) : Math.min(o.mode === 'mini' ? 10.5 : 10, rowH * (o.mode === 'mini' ? 0.6 : 0.5));
  const mS = big ? Math.max(7, Math.min(9, rowH * 0.17)) : Math.max(5, Math.min(7, rowH * 0.3));
  const lineN = numS * 1.25, lineM = mS * 1.22;
  for (let wk = 0; wk < g.weeks; wk++) {
    const row = cal.addStack();
    row.layoutHorizontally();
    for (let c = 0; c < 7; c++) {
      const iso = addDays(g.from, wk * 7 + c), d = fromISO(iso), day = dayOf(data, iso), m = calMarks(day);
      const inM = d.getMonth() === g.month, op = inM ? 1 : 0.35, red = m.hol || c === 0 || day.color === 'red';
      const cell = row.addStack();
      cell.size = new Size(cw, o.grow ? 0 : rowH);
      cell.layoutVertically();
      if (iso === today) {
        cell.borderWidth = 2; cell.borderColor = S.border; cell.cornerRadius = 8; cell.backgroundColor = S.fill(0.35);
      } else if (rangeAt(data, iso)) {
        cell.backgroundColor = S.fill(0.25);
      }
      if (!big) {
        // 숫자만 (marks: 그 아래 ★ ! • 한 줄, 없으면 빈 줄로 숫자 높이를 맞춘다)
        cell.centerAlignContent();
        cell.addSpacer();
        gText(cell, String(d.getDate()), numS, { w: red ? 'b' : 'r', op, min: 0.6 });
        if (o.mode === 'marks') {
          const mk = (m.spc ? '★' : '') + (m.due ? '!' : '') + (m.left ? '•' : '');
          gText(cell, mk || ' ', mS, { w: 'b', op: inM ? 0.9 : 0.35, min: 0.5 });
        }
        cell.addSpacer();
        continue;
      }
      // 날짜 숫자와 ★ · !, 그 아래 이름 한 줄씩(넘치면 …), 맨 아래 남은 할 일 "•2"
      cell.setPadding(2, 3, 2, 2);
      gText(cell, String(d.getDate()) + (m.spc ? '★' : '') + (m.due ? '!' : ''), numS, { w: red ? 'b' : 'r', op, min: 0.6 });
      const left = inM ? m.left : 0;
      if (inM) {
        const list = monthCellNames(data, iso, c);
        const nl = Math.max(0, Math.min(o.lite ? 1 : 4, Math.floor((rowH - 4 - lineN - (left ? lineM : 0)) / lineM)));
        list.slice(0, nl).forEach(x => gText(cell, x.n, mS, { w: x.h ? 's' : x.r ? 'm' : 'r', op: x.c === 'due' && !x.h ? 0.75 : 0.95, min: 1 }));   // min 1: 줄이지 않고 … 로 자른다
      }
      cell.addSpacer();
      if (left) gText(cell, '•' + left, mS, { w: 's', op: 0.8, min: 0.7 });
    }
  }
}
/* 다가오는 날 카드 (중간 크기 오른쪽): "다가오는 날" · D-day 칩, 5줄 "12/25 성탄절" (특별한 날 ★, 마감일 !, 공휴일은 굵게) */
function glassUpcoming(parent, W, H, data, today, lite) {
  const S = glassStyle(), P = 7, card = gCard(parent, W, H, P), iw = W - P * 2, labH = 13;
  const lab = card.addStack();
  lab.size = new Size(iw, labH); lab.layoutHorizontally(); lab.centerAlignContent();
  gText(lab, '다가오는 날', 8, { w: 's', op: 0.7, min: 0.8 });
  lab.addSpacer();
  const dd = sortedDdays(data, today)[0];
  if (dd) gChip(lab, dd.n + ' ' + ddLabel(dd.d), 8, dd.d === 0, false);
  card.addSpacer(3);
  const N = 5, lineH = lite ? 0 : 1, avail = H - P * 2 - labH - 3;
  const rowH = Math.floor((avail - lineH * (N - 1)) / N * 10) / 10, fs = Math.min(11, rowH * 0.62);
  const list = monthUpcoming(data, today, N);
  for (let i = 0; i < N; i++) {
    if (i > 0 && lineH) {
      const ln = card.addStack();
      ln.size = new Size(iw, 1); ln.backgroundColor = S.fill(0.35);
      ln.addSpacer();
    }
    const r = card.addStack();
    r.size = new Size(iw, rowH);
    r.layoutHorizontally(); r.centerAlignContent();
    const x = list[i];
    if (x) {
      gText(r, x.lab, fs, { w: 'b', min: 0.8 });
      r.addSpacer(5);
      gText(r, (x.k === 2 ? '!' : x.k === 0 ? '★' : '') + x.n, fs, { w: x.k === 1 ? 's' : 'r', op: x.k === 2 ? 0.8 : 1 });
    } else if (i === 0) gText(r, '이번 달 남은 날이 없어요', fs, { op: 0.6 });
    r.addSpacer();
  }
}

/* ================= lock: 잠금 화면 위젯 (글자만) =================
   Parameter가 lock이거나 잠금 화면 크기(accessoryRectangular · accessoryCircular · accessoryInline)일 때.
   오늘 하루만: 테두리 칸 · 배경 · 그림 없이 addText(와 줄 맞춤용 addStack)만 쓴다.
   홈 화면 크기에 lock을 넣으면 같은 내용을 글자만 키워서 보여 준다. */
function lockInfo(data, today) {
  const day = dayOf(data, today), names = day.names || [];
  const nm = names.find(o => o.c !== 'due' && !o.h) || names.find(o => o.h) || names.find(o => o.c === 'due');
  const tasks = day.tasks || [], left = byTime(tasks.filter(t => !t.x));
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  const next = left.find(t => t.s != null && (t.e != null ? t.e : t.s) > nowMin) || left[0] || null;
  return { name: nm ? nm.n : '', total: tasks.length, left, next };
}
const lockLine = t => (t.s != null ? clock(t.s) + ' ' : '○ ') + (t.t || '제목 없음');
function lockText(st, s, size, w, home) {
  const t = st.addText(String(s));
  t.font = gFont(size, w);
  if (home) t.textColor = glassStyle().ink;     // 잠금 화면은 아이폰이 색을 정한다
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}
function makeLock(fam, r, today, raw) {
  const w = new ListWidget();
  const home = !String(fam || '').startsWith('accessory');
  if (DEBUG && home) debugLine(w, raw, fam);
  const dt = fromISO(today), head = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + WD[dt.getDay()];
  if (!r.data) {
    if (fam === 'accessoryInline' || fam === 'accessoryCircular') lockText(w, fam === 'accessoryInline' ? r.title : '!', fz(12), 'b', home);
    else { lockText(w, r.title, fz(13), 'b', home); lockText(w, r.msg, fz(11), 'r', home); }
    return w;
  }
  const L = lockInfo(r.data, today), n = L.left.length;
  if (fam === 'accessoryInline') {
    // 시계 위 한 줄: 할 일 N개 · 다음 10:00 수학 문제
    lockText(w, n ? '할 일 ' + n + '개' + (L.next ? ' · 다음 ' + lockLine(L.next).replace(/^○ /, '') : '')
                  : (L.total ? '✓ 모두 완료' : '오늘 할 일 없음'), fz(12), 'm', false);
    return w;
  }
  if (fam === 'accessoryCircular') {
    // 원형: 남은 할 일 개수를 크게, 그 아래 작게 "할 일"
    w.addSpacer();
    const a = w.addStack(); a.addSpacer(); lockText(a, L.total && !n ? '✓' : String(n), fz(22), 'b', false); a.addSpacer();
    const b = w.addStack(); b.addSpacer(); lockText(b, '할 일', fz(9), 'm', false); b.addSpacer();
    w.addSpacer();
    return w;
  }
  // 직사각형 (홈 화면 크기면 글자만 키운다)
  const k = home ? (fam === 'small' ? 1.25 : fam === 'medium' ? 1.5 : 2) : 1;
  if (home) w.setPadding(14, 14, 14, 14);
  w.spacing = home ? 4 * k : 1;
  const s1 = fz(14) * k, s2 = fz(12.5) * k;
  lockText(w, head + ' ' + (L.name || '남은 할 일 ' + n + '개'), s1, 'b', home);
  if (!L.total) lockText(w, '오늘 할 일 없음', s2, 'r', home);
  else if (!n) lockText(w, '✓ 모두 완료', s2, 'r', home);
  else {
    const show = L.left.slice(0, 2);
    show.forEach((t, i) => {
      const row = w.addStack();
      row.layoutHorizontally(); row.centerAlignContent();
      lockText(row, lockLine(t), s2, 'r', home);
      if (i === show.length - 1 && n > show.length) { row.addSpacer(4); lockText(row, '+' + (n - show.length), s2, 'm', home); }
      row.addSpacer();
    });
  }
  if (home) { w.addSpacer(); stampRow(w, r); }        // 잠금 화면 크기에는 넣지 않는다 (아이폰이 정한 작은 칸)
  return w;
}

function makeGlass(kind, fam, r, today, lite, raw) {
  const w = glassBase();
  if (DEBUG) debugLine(w, raw, fam);
  STAMP = !!r.data;                    // 맨 아래 갱신 시각 줄만큼 높이를 비워 두고 그린다
  try { buildGlass(w, kind, fam, r, today, lite); } finally { STAMP = false; }
  if (r.data) stampRow(w, r);
  return w;
}
function buildGlass(w, kind, fam, r, today, lite) {
  if (!r.data) glassMessage(w, r.title, r.msg);
  else if (kind === 'main') {
    if (fam === 'small') glassMainSmall(w, r.data, today);
    else if (fam === 'medium') glassMainMedium(w, r.data, today, lite);
    else if (fam === 'tall') glassMainTall(w, r.data, today, lite);
    else glassMain(w, fam, r.data, today, lite);
  }
  else if (kind === 'month') glassMonth(w, fam, r.data, today, lite);
  else if (kind === 'week') glassWeek(w, fam, r.data, today);
  else if (kind === 'dday') glassDday(w, fam, r.data, today);
  else glassDay(w, fam, r.data, today, lite);
}

/* ---------- 맨 아래 구석 갱신 시각: 서버에서 받았으면 "00:47 갱신", 캐시로 그렸으면 "오프라인" ---------- */
const stampText = r => r.stale ? '오프라인' : (r.at ? pad2(new Date(r.at).getHours()) + ':' + pad2(new Date(r.at).getMinutes()) + ' 갱신' : '');
function stampRow(w, r) {
  const s = stampText(r);
  if (!s) return;
  const row = w.addStack();
  row.layoutHorizontally();
  row.addSpacer();
  const t = row.addText(s);
  t.font = Font.mediumSystemFont(6.5);
  t.textColor = glassStyle().ink;
  t.textOpacity = 0.5;
  t.lineLimit = 1;
}
/* 그림 위젯: 오른쪽 아래 여백에 직접 그린다 (배치는 그대로) */
function drawStamp(ctx, T, W, H, r) {
  const s = stampText(r || {});
  if (s) text(ctx, s, W - 74, H - 8.4, 70, 6, T.text3, { w: 'm', align: 'r', nofit: true });
}

/* ---------- 오류가 나면 빈 화면 대신 오류 문구 (그림 없이 글자만) ---------- */
function errorWidget(e, raw) {
  const w = new ListWidget();
  w.setPadding(10, 10, 10, 10);
  if (DEBUG) { try { debugLine(w, raw, modeOf(raw)); } catch (x) {} }
  const msg = (e && e.message ? e.message : String(e)) + (e && e.line ? ' (줄 ' + e.line + ')' : '');
  const a = w.addText('위젯 오류');
  a.font = Font.boldSystemFont(11);
  w.addSpacer(3);
  const b = w.addText(msg);
  b.font = Font.systemFont(9);
  b.minimumScaleFactor = 0.6;
  try { a.textColor = b.textColor = Color.dynamic(new Color('#1C1C1E'), new Color('#FFFFFF')); b.textOpacity = 0.8; } catch (x) {}
  w.addSpacer();
  w.url = SERVER + '/';
  w.refreshAfterDate = new Date(Date.now() + REFRESH_MIN * 60 * 1000);
  return w;
}

/* ---------- 서버에서 읽기. 위젯은 최근 응답(캐시)을 먼저 쓰고, 실패하면 마지막으로 받아 둔 내용 ----------
   위젯이 실행될 때마다 늘 서버에 새로 묻는다. 저장해 둔 응답(캐시)은 서버에 묻지 못했을 때
   (인터넷 없음 · 타임아웃 · 서버 오류)만 쓰고, 그때는 위젯 구석에 "오프라인"이라고 적는다.
   day · week · dday: 오늘부터 8일 (세 위젯이 캐시를 함께 쓴다)
   main · month: 이번 달 달력 6주까지 (두 위젯이 캐시를 함께 쓴다) (최대 42일, 할 일 제목은 오늘부터 14일만 오고 나머지 날은 개수만 온다) */
function docPath(name) {
  const fm = FileManager.local();
  return fm.joinPath(fm.documentsDirectory(), name);
}
function rangeFor(kind, today) {
  if (kind === 'main' || kind === 'month') { const g = monthGrid(today); return { from: g.from, to: g.to, file: MAIN_CACHE_FILE }; }
  return { from: today, to: addDays(today, DAYS_AHEAD), file: CACHE_FILE };
}
function readCache(file) {
  try { const fm = FileManager.local(), p = docPath(file); return fm.fileExists(p) ? JSON.parse(fm.readString(p)) : null; }
  catch (e) { return null; }
}
function removeFiles(names) {
  const fm = FileManager.local();
  names.forEach(n => { try { if (fm.fileExists(docPath(n))) fm.remove(docPath(n)); } catch (e) {} });
}
async function load(key, today, rg) {
  // t: 요청마다 주소가 달라서 중간 캐시(iOS · CDN)가 예전 응답을 돌려줄 수 없다
  const url = SERVER + '/api/widget?from=' + rg.from + '&to=' + rg.to + '&detail=' + today + '&t=' + Date.now();
  let status = 0;
  try {
    const req = new Request(url);
    req.headers = { Authorization: 'Bearer ' + key, Accept: 'application/json', 'Cache-Control': 'no-cache, no-store', Pragma: 'no-cache' };
    req.timeoutInterval = TIMEOUT_S;
    const body = await req.loadString();
    status = (req.response && req.response.statusCode) || 0;
    if (status === 200) {
      const data = JSON.parse(body), at = Date.now();
      try { FileManager.local().writeString(docPath(rg.file), JSON.stringify({ at, from: rg.from, today, data })); } catch (e) {}
      return { data, at };
    }
  } catch (e) { status = status || -1; }
  if (status === 401) {
    removeFiles([CACHE_FILE, MAIN_CACHE_FILE]);
    return { title: '위젯 키를 확인해 주세요', msg: '키가 새로 만들어졌거나 삭제됐어요. Scriptable에서 이 스크립트를 실행해 새 키를 넣어 주세요.' };
  }
  const c = readCache(rg.file);
  if (c && c.data) return { data: c.data, stale: true, at: c.at || 0 };
  return { title: '불러오지 못했어요', msg: '인터넷 연결을 확인해 주세요. 15분쯤 뒤에 다시 시도해요.' };
}
async function getData(today, kind) {
  const key = Keychain.contains(KEY_NAME) ? Keychain.get(KEY_NAME) : '';
  if (!key) return { title: '위젯 키가 필요해요', msg: 'Scriptable 앱에서 이 스크립트를 한 번 실행하고, 앱 설정 → 위젯에서 만든 키를 붙여 넣어 주세요.' };
  return await load(key, today, rangeFor(kind, today));       // 캐시가 있어도 늘 서버에 먼저 묻는다
}

function parseParam(p) {
  const words = String(p || '').trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
  const size = words.map(x => /^(\d{2,4})[x×*](\d{2,4})$/.exec(x)).find(Boolean);
  const named = ['lock', 'month', 'main', 'week', 'dday', 'day'].find(k => words.includes(k));
  const kind = named || 'main';                                          // 종류를 안 적으면 main glass (debug만 적어도)
  return { kind, glass: kind === 'lock' || words.includes('glass') || !named,
           debug: words.includes('debug'), tall: words.includes('tall'), noupdate: words.includes('noupdate'), size: size ? [+size[1], +size[2]] : null };
}
function render(kind, fam, data, today, dark, msg, x2) {
  const T = dark ? DARK : LIGHT, sz = widgetSize(fam), ctx = mk(sz.w, sz.h, x2);
  if (!data) drawMessage(ctx, T, sz.w, sz.h, msg.title, msg.msg);
  else if (kind === 'main') {
    if (fam === 'small') drawMainSmall(ctx, T, sz.w, sz.h, data, today);
    else if (fam === 'medium') drawMainMedium(ctx, T, sz.w, sz.h, data, today);
    else if (fam === 'tall') drawMainTall(ctx, T, sz.w, sz.h, data, today);
    else drawMain(ctx, T, sz.w, sz.h, data, today, fam);
  }
  else if (kind === 'month') drawMonthWidget(ctx, T, sz.w, sz.h, data, today, fam);
  else if (kind === 'week') drawWeek(ctx, T, sz.w, sz.h, data, today, fam);
  else if (kind === 'dday') drawDday(ctx, T, sz.w, sz.h, data, today, fam);
  else drawDay(ctx, T, sz.w, sz.h, data, today, fam);
  if (data) drawStamp(ctx, T, sz.w, sz.h, msg);
  return ctx.getImage();
}
/* 화면 배율로 그리다 오류가 나면 2배 고정으로 한 번 더 */
function renderSafe(kind, fam, data, today, dark, msg, x2) {
  try { return render(kind, fam, data, today, dark, msg, x2); }
  catch (e) {
    if (x2) throw e;
    const img = render(kind, fam, data, today, dark, msg, true);
    try { FileManager.local().writeString(docPath(X2_FILE), '2'); } catch (e2) {}
    return img;
  }
}
/* fam: modeOf로 바꾼 배치 이름 (small · medium · large · extraLarge · tall · accessory…), raw: config.widgetFamily 그대로 (debug 표시용) */
async function makeWidget(kind, fam, glass, raw) {
  const today = isoOf(new Date());
  const r = await getData(today, kind);
  /* 메모리 한도로 위젯이 멈추면 catch로 잡히지 않는다. 만드는 동안 표시 파일을 두고,
     다음 실행에서 그 파일이 남아 있으면 그림 위젯은 2배 고정 배율로, 글자 위젯은 스택을 줄여(lite) 만든다 */
  const fm = FileManager.local(), flag = docPath(RENDER_FLAG), inW = config.runsInWidget;
  if (inW && fm.fileExists(flag)) { try { fm.writeString(docPath(glass ? LITE_FILE : X2_FILE), '1'); } catch (e) {} }
  if (inW) { try { fm.writeString(flag, String(Date.now())); } catch (e) {} }
  try {
    let w;
    if (kind === 'lock') w = makeLock(fam, r, today, raw);
    else if (glass) w = makeGlass(kind, fam, r, today, inW && fm.fileExists(docPath(LITE_FILE)), raw);
    else {
      const dark = Device.isUsingDarkAppearance(), T = dark ? DARK : LIGHT, sz = widgetSize(fam);
      w = new ListWidget();
      w.setPadding(DEBUG ? 4 : 0, 0, 0, 0);
      if (DEBUG) debugLine(w, raw, fam);
      // 배경색은 따로: 기본 모양에서는 이 그라데이션이 보이고, 투명·색조 모양에서는 아이폰이 지운다
      w.backgroundColor = new Color(T.bg[1][0]);
      const g = new LinearGradient();
      g.colors = T.bg.map(s => new Color(s[0]));
      g.locations = T.bg.map(s => s[1]);
      g.startPoint = new Point(0, 0);
      g.endPoint = new Point(0, 1);
      w.backgroundGradient = g;
      // 그림은 투명 바탕에 그려서 내용으로 넣는다 (여백 0, 위젯 크기에 꽉 차게)
      const x2 = inW && fm.fileExists(docPath(X2_FILE));
      const wi = w.addImage(renderSafe(kind, fam, r.data || null, today, dark, r, x2));
      wi.resizable = true;
      if (FLEX) wi.applyFittingContentMode();      // 크기를 정확히 모르면: 잘리지 않게 칸에 맞춰 늘리고 줄인다
      else { wi.imageSize = new Size(sz.w, sz.h); wi.applyFillingContentMode(); }
    }
    w.url = SERVER + '/';
    w.refreshAfterDate = new Date(Date.now() + REFRESH_MIN * 60 * 1000);
    return w;
  } finally {
    if (inW) { try { if (fm.fileExists(flag)) fm.remove(flag); } catch (e) {} }
  }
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
  removeFiles([CACHE_FILE, MAIN_CACHE_FILE]);
  return true;
}
async function appMenu() {
  if (!Keychain.contains(KEY_NAME) && !(await askKey())) return;
  const items = [['글자 메인 · main glass (작은 크기)', 'main', 'small', true], ['글자 메인 · main glass (중간 크기)', 'main', 'medium', true],
                 ['글자 메인 · main glass (큰 크기)', 'main', 'large', true],
                 ['메인 · main (작은 크기)', 'main', 'small'], ['메인 · main (중간 크기)', 'main', 'medium'], ['메인 · main (큰 크기)', 'main', 'large'],
                 ['메인 · main (세로로 긴 크기, 그림으로)', 'main', 'tall'],
                 ['잠금 화면 · lock (직사각형)', 'lock', 'accessoryRectangular', true], ['잠금 화면 · lock (원형)', 'lock', 'accessoryCircular', true],
                 ['잠금 화면 · lock (시계 위 한 줄)', 'lock', 'accessoryInline', true], ['lock (홈 화면 작은 크기)', 'lock', 'small', true],
                 ['하루 (작은 크기)', 'day', 'small'], ['하루 (중간 크기)', 'day', 'medium'], ['하루 (큰 크기)', 'day', 'large'],
                 ['하루 (세로로 긴 크기, 그림으로)', 'day', 'tall'], ['주간 (중간 크기)', 'week', 'medium'], ['주간 (큰 크기)', 'week', 'large'],
                 ['D-day (작은 크기)', 'dday', 'small'], ['D-day (중간 크기)', 'dday', 'medium'],
                 ['글자 하루 · day glass (작은 크기)', 'day', 'small', true], ['글자 하루 · day glass (중간 크기)', 'day', 'medium', true],
                 ['글자 하루 · day glass (큰 크기)', 'day', 'large', true], ['글자 주간 · week glass (중간 크기)', 'week', 'medium', true],
                 ['글자 D-day · dday glass (작은 크기)', 'dday', 'small', true],
                 ['글자 달력 · month glass (작은 크기)', 'month', 'small', true], ['글자 달력 · month glass (중간 크기)', 'month', 'medium', true],
                 ['글자 달력 · month glass (큰 크기)', 'month', 'large', true],
                 ['달력 · month (작은 크기)', 'month', 'small'], ['달력 · month (중간 크기)', 'month', 'medium'], ['달력 · month (큰 크기)', 'month', 'large'],
                 ['달력 · month (세로로 긴 크기, 그림으로)', 'month', 'tall']];
  const a = new Alert();
  a.title = 'to do planner 위젯';
  a.message = '위젯 키가 저장돼 있어요. 미리 보기를 고르거나 키를 바꿀 수 있어요.';
  items.forEach(i => a.addAction('미리 보기: ' + i[0]));
  a.addAction('지금 업데이트 확인');
  a.addAction('위젯 키 바꾸기');
  a.addDestructiveAction('위젯 키 지우기');
  a.addCancelAction('닫기');
  const i = await a.presentSheet();
  if (i < 0) return;
  if (i < items.length) {
    const it = items[i];
    FLEX = false;
    if (it[2] === 'tall') {
      // Scriptable에는 세로로 긴 크기 미리 보기 창이 없어서, 그 크기로 그린 그림을 바로 보여 준다
      const today = isoOf(new Date()), r = await getData(today, it[1]);
      await QuickLook.present(renderSafe(it[1], 'tall', r.data || null, today, Device.isUsingDarkAppearance(), r, false), true);
      return;
    }
    const w = await makeWidget(it[1], it[2], !!it[3], it[2]);
    const pv = { small: 'presentSmall', medium: 'presentMedium', large: 'presentLarge', accessoryRectangular: 'presentAccessoryRectangular',
                 accessoryCircular: 'presentAccessoryCircular', accessoryInline: 'presentAccessoryInline' }[it[2]];
    await (typeof w[pv] === 'function' ? w[pv]() : w.presentSmall());   // 잠금 화면 미리 보기가 없는 Scriptable이면 작은 크기로
  } else if (i === items.length) {
    let r;
    try { r = await autoUpdate(true); } catch (e) { r = { state: 'fail', msg: e.message }; }
    const m = new Alert();
    m.title = r.state === 'updated' ? '업데이트했어요' : r.state === 'same' ? '최신 버전이에요' : '업데이트하지 못했어요';
    m.message = r.state === 'updated' ? r.lines + '줄짜리 새 버전을 저장했어요. 스크립트를 닫았다가 다시 열면 새 버전이에요.'
              : r.state === 'same' ? 'GitHub의 파일과 같아요.' : (r.msg || '') + '\n지금 버전은 그대로예요.';
    m.addAction('확인');
    await m.presentAlert();
  }
  else if (i === items.length + 1) await askKey();
  else if (i === items.length + 2) {
    Keychain.remove(KEY_NAME);
    removeFiles([CACHE_FILE, MAIN_CACHE_FILE, RENDER_FLAG, X2_FILE, LITE_FILE]);
  }
}

/* ---------- 자동 업데이트: 하루 한 번 GitHub의 최신 파일과 비교해서 다르면 이 스크립트를 덮어쓴다 ----------
   받은 파일이 끝까지 왔는지(마지막 줄), 문법 오류가 없는지(실행하지 않고 읽어 보기만) 확인한 뒤에만 덮어쓴다.
   실패하면 지금 버전을 그대로 쓰고, 덮어쓴 새 버전은 다음 새로 고침부터 쓰인다. Parameter에 noupdate면 하지 않는다 */
const UPDATE_URL = 'https://raw.githubusercontent.com/kde-tech/Planly/main/widget/planner-widget.js';
const UPDATE_FILE = 'planly-widget-update.json';   // 마지막으로 확인한 시각
const UPDATE_EVERY_H = 24;
async function autoUpdate(force) {
  const fm0 = FileManager.local(), stamp = docPath(UPDATE_FILE);
  if (!force) {
    try { const s = fm0.fileExists(stamp) ? JSON.parse(fm0.readString(stamp)) : null;
          if (s && Date.now() - s.at < UPDATE_EVERY_H * 3600 * 1000) return { state: 'skip' }; } catch (e) {}
  }
  try { fm0.writeString(stamp, JSON.stringify({ at: Date.now() })); } catch (e) {}   // 실패해도 하루에 한 번만 시도
  const req = new Request(UPDATE_URL + '?t=' + Date.now());
  req.timeoutInterval = TIMEOUT_S;
  const code = await req.loadString();
  if ((req.response && req.response.statusCode) !== 200) return { state: 'fail', msg: '받지 못했어요 (' + ((req.response && req.response.statusCode) || '연결 안 됨') + ')' };
  if (code.length < 50000 || !/await main\(\);\s*$/.test(code)) return { state: 'fail', msg: '파일을 끝까지 받지 못했어요' };
  try { new (Object.getPrototypeOf(async function () {}).constructor)(code); }        // 읽어 보기만 한다 (실행하지 않음)
  catch (e) { return { state: 'fail', msg: '새 파일에 문법 오류가 있어요: ' + e.message }; }
  const path = module.filename;
  let fm = FileManager.iCloud(), mine = null;
  try { mine = fm.readString(path); } catch (e) {}
  if (mine == null) { fm = FileManager.local(); try { mine = fm.readString(path); } catch (e) {} }
  if (mine === code) return { state: 'same' };
  fm.writeString(path, code);
  return { state: 'updated', lines: code.split('\n').length };
}

/* ---------- 플래너 앱의 "위젯 새로 고침" 버튼: scriptable:///run/스크립트이름?refresh=1 ----------
   미리 보기 메뉴 없이 서버에서 새로 받아 캐시만 갱신하고(한 달치 · 8일치 둘 다) 바로 플래너로 돌아간다 */
async function refreshRun() {
  const today = isoOf(new Date());
  for (const kind of ['main', 'day']) { try { await getData(today, kind); } catch (e) {} }
  Safari.open(SERVER + '/');
}

/* ---------- 단축어 자동화에서 실행 (위젯도 아니고 Scriptable 앱 화면도 아닐 때) ----------
   창(메뉴 · 알림 · 키 묻기)을 하나도 띄우지 않는다. 서버에서 새로 받아 캐시만 갱신하고,
   단축어에는 "갱신 완료" 또는 "실패"를 돌려준다. 위젯 키가 없으면 아무것도 묻지 않고 "실패"로 끝낸다 */
async function shortcutRun() {
  if (!Keychain.contains(KEY_NAME)) return '위젯 키 없음';        // 키를 묻는 창도 띄우지 않는다
  const today = isoOf(new Date());
  let ok = true;
  for (const kind of ['main', 'day']) {                       // 한 달치 · 8일치 캐시 둘 다
    try { const r = await getData(today, kind); if (!r.data || r.stale) ok = false; }   // 캐시로 대신했거나 오류면 실패
    catch (e) { ok = false; }
  }
  return ok ? '갱신 완료' : '실패';
}

/* 실행 환경: 'widget'(홈 · 잠금 화면 위젯) · 'shortcut'(단축어 · 자동화 · Siri) · 'app'(Scriptable 앱 화면) */
function runMode() {
  if (config.runsInWidget || config.runsInAccessoryWidget) return 'widget';
  if (config.runsWithSiri || !config.runsInApp) return 'shortcut';
  return 'app';
}

async function main() {
  const mode = runMode();
  if (mode === 'shortcut') {
    // 단축어에서는 화면을 띄울 수 없다: Alert · presentSheet · presentAlert · present… 를 하나도 부르지 않는다.
    // 오류가 나도 창 없이 결과 글자만 돌려주고 조용히 끝낸다
    let out = '실패';
    try { out = await shortcutRun(); } catch (e) { try { console.error(e); } catch (e2) {} }
    try { Script.setShortcutOutput(out); } catch (e) {}
    try { Script.complete(); } catch (e) {}
    return;
  }
  const p = parseParam(args.widgetParameter);
  DEBUG = p.debug; SIZE_FORCE = p.size; FORCE_TALL = p.tall;
  if (mode === 'widget') {
    let w;
    const raw = config.widgetFamily;
    const lock = p.kind === 'lock' || String(raw || '').startsWith('accessory');   // 잠금 화면 크기는 늘 lock
    try {
      const fam = modeOf(raw);
      FLEX = fam === 'tall' && !SIZE_FORCE;      // 세로로 긴 크기 · 모르는 크기: 마지막 칸이 늘어나 칸을 채운다
      w = await makeWidget(lock ? 'lock' : p.kind, fam, lock || p.glass, raw);
    }
    catch (e) { w = errorWidget(e, raw); }
    if (!p.noupdate) { try { await autoUpdate(false); } catch (e) {} }       // 위젯은 이미 다 만들었다: 업데이트가 실패해도 그대로 보여 준다
    Script.setWidget(w);
  } else if (args.queryParameters && args.queryParameters.refresh) {
    try { await refreshRun(); } catch (e) { console.error(e); }
  } else {
    try { await appMenu(); }
    catch (e) { console.error(e); await errorWidget(e).presentMedium(); }
  }
  Script.complete();
}

await main();
