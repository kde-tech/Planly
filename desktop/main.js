/* to do planner 바탕화면 위젯 (Windows)
   테두리 · 제목 줄 · 주소창 없는 작은 창에 https://todoplanner.pages.dev/widget 을 띄운다.
   작업 표시줄에는 안 보이고, 알림 영역(시계 옆) 아이콘의 메뉴로 다룬다.
   - 끌어서 옮기기 · 모서리를 끌어 크기 바꾸기, 위치와 크기는 기억했다가 다음에 그대로
   - 항상 위에 두기 · 위치와 크기 잠그기 · 크기 고르기(작게 · 중간 · 크게 · 길게) · 새로 고침
   - 컴퓨터를 켤 때 자동 실행 (처음 실행할 때 켜 둔다)
   - 모양: 투명 유리(기본) · 완전 투명 · 불투명, 투명일 때 글자색(흰색 · 검은색 · 윈도우 모드). 투명은 창 자체를 비치게 하고 페이지에 ?look=glass|clear 를 붙인다
   위젯 키와 마지막으로 받은 일정은 페이지가 이 프로그램 안(localStorage)에 저장한다. */
const { app, BrowserWindow, Tray, Menu, shell, nativeImage, screen, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');

const WIDGET_URL = 'https://todoplanner.pages.dev/widget';
const LOOKS = [['glass', '투명 유리 (아이폰처럼)'], ['clear', '완전 투명 (글자만)'], ['', '불투명 (앱과 같은 색)']];
const INKS = [['w', '흰 글자 (어두운 바탕화면)'], ['b', '검은 글자 (밝은 바탕화면)'], ['auto', '윈도우 모드 따라']];
const SIZES = [['작게', 190, 210], ['중간', 380, 200], ['크게', 380, 420], ['길게', 380, 640]];
const ICON = path.join(__dirname, 'icon.png');

let win = null, tray = null, st = null, retryTimer = null;
const pageURL = () => WIDGET_URL + (st.look ? '?look=' + st.look + '&ink=' + (st.ink || 'w') : '');

/* ---------- 상태 저장 (위치 · 크기 · 설정) ---------- */
const stFile = () => path.join(app.getPath('userData'), 'widget-state.json');
function readState() { try { return JSON.parse(fs.readFileSync(stFile(), 'utf8')); } catch (e) { return {}; } }
function saveState() { try { fs.writeFileSync(stFile(), JSON.stringify(st)); } catch (e) {} }

/* ---------- 페이지에 덧입히는 모양: 어디를 잡아도 창이 끌리게, 프로그램에선 필요 없는 버튼은 숨긴다 ---------- */
const CSS_COMMON = '#bSize,#bApp{display:none!important}::-webkit-scrollbar{display:none}';
const CSS_DRAG = 'html,body{-webkit-app-region:drag}button,input,a,select,textarea,.tools{-webkit-app-region:no-drag}';
let cssKey = null;
async function applyCss() {
  if (!win) return;
  try {
    if (cssKey) { await win.webContents.removeInsertedCSS(cssKey); cssKey = null; }
    cssKey = await win.webContents.insertCSS(CSS_COMMON + (st.locked ? '' : CSS_DRAG));
  } catch (e) {}
}

/* 저장된 위치가 지금 연결된 화면 밖이면 주 화면 오른쪽 위로 */
function onScreen(b) {
  return screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return b.x + 40 > a.x && b.x < a.x + a.width - 40 && b.y + 20 > a.y && b.y < a.y + a.height - 20;
  });
}

/* 페이지 파일(HTML)은 늘 새로 받게: 브라우저 캐시와 service worker 캐시만 비운다 (위젯 키가 든 localStorage는 그대로) */
async function freshPage() {
  try {
    const ses = require('electron').session.defaultSession;
    await ses.clearCache();
    await ses.clearStorageData({ storages: ['cachestorage', 'serviceworkers'] });
  } catch (e) {}
}

function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea;
  if (st.x == null || !onScreen(st)) { st.x = wa.x + wa.width - st.w - 24; st.y = wa.y + 24; }
  win = new BrowserWindow({
    x: st.x, y: st.y, width: st.w, height: st.h, minWidth: 160, minHeight: 150,
    frame: false, skipTaskbar: true, show: false, title: 'to do planner 위젯',
    resizable: !st.locked, movable: !st.locked, alwaysOnTop: !!st.top,
    maximizable: false, minimizable: false, fullscreenable: false,
    // 투명 모양: 창 바탕을 비워 바탕화면이 비친다 (투명 창은 만든 뒤 바꿀 수 없어서 모양을 바꾸면 창을 새로 만든다)
    transparent: !!st.look, hasShadow: !st.look,
    backgroundColor: st.look ? '#00000000' : (nativeTheme.shouldUseDarkColors ? '#191814' : '#E0DCD2'),
    icon: ICON,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false }
  });
  win.setMenu(null);
  win.loadURL(pageURL());
  win.webContents.on('did-finish-load', applyCss);
  // 인터넷이 안 되어 페이지를 못 열면: 안내를 보여 주고 1분마다 다시
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (!isMain || code === -3) return;   // -3: 다른 이동으로 취소된 것
    const html = '<body style="margin:0;height:100vh;display:grid;place-items:center;font:13px system-ui,\'Malgun Gothic\';' +
      (st.look ? 'background:rgba(20,20,22,.45);border-radius:18px;' : 'background:#191814;') + 'color:#A39C8B;-webkit-app-region:drag;text-align:center">인터넷 연결을 기다리는 중이에요<br>1분마다 다시 시도해요</body>';
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => win && win.loadURL(pageURL()), 60 * 1000);
  });
  // 페이지 안의 링크(앱 열기 등)는 평소 쓰는 브라우저로
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(WIDGET_URL)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  // 모니터마다 배율이 다르면(예: 주 모니터 150%, 옆 모니터 100%) 창이 옆 모니터로 가면서 Windows가 크기를 줄여 버린다.
  // 창이 제자리에 놓인 뒤 저장해 둔 크기로 한 번 더 맞춘다 (그동안의 크기 변화는 저장하지 않는다)
  const want = { x: st.x, y: st.y, width: st.w, height: st.h };
  let settling = true;
  win.once('ready-to-show', () => {
    win.setBounds(want); win.showInactive(); win.setBounds(want);
    setTimeout(() => { if (win) win.setBounds(want); settling = false; }, 300);
  });
  const keep = () => { if (!win || settling) return; const b = win.getBounds(); Object.assign(st, { x: b.x, y: b.y, w: b.width, h: b.height }); saveState(); };
  win.on('moved', keep);
  win.on('resized', keep);
  win.on('closed', () => { win = null; });
}

function remakeWindow() {
  if (win) { const old = win; win = null; old.removeAllListeners('closed'); old.destroy(); }
  cssKey = null;
  createWindow();
}

/* ---------- 알림 영역 아이콘과 메뉴 ---------- */
function showWidget() { if (!win) createWindow(); else { win.show(); win.focus(); } }
function buildMenu() {
  const auto = app.getLoginItemSettings().openAtLogin;
  return Menu.buildFromTemplate([
    { label: '위젯 보이기', click: showWidget },
    { label: '위젯 숨기기', click: () => win && win.hide() },
    { type: 'separator' },
    { label: '항상 위에 두기', type: 'checkbox', checked: !!st.top,
      click: m => { st.top = m.checked; saveState(); if (win) win.setAlwaysOnTop(st.top); } },
    { label: '위치·크기 잠그기', type: 'checkbox', checked: !!st.locked,
      click: m => { st.locked = m.checked; saveState(); if (win) { win.setMovable(!st.locked); win.setResizable(!st.locked); applyCss(); } } },
    { label: '크기', submenu: SIZES.map(s => ({ label: s[0] + ' (' + s[1] + '×' + s[2] + ')',
      click: () => { if (!win) return; const b = win.getBounds(); win.setBounds({ x: b.x, y: b.y, width: s[1], height: s[2] }); } })) },
    { label: '모양', submenu: LOOKS.map(([v, name]) => ({ label: name, type: 'radio', checked: (st.look || '') === v,
      click: () => { if ((st.look || '') === v) return; st.look = v; saveState(); remakeWindow(); } }))
      .concat([{ type: 'separator' }], INKS.map(([v, name]) => ({ label: name, type: 'radio', enabled: !!st.look, checked: (st.ink || 'w') === v,
        click: () => { st.ink = v; saveState(); if (win) win.loadURL(pageURL()); } }))) },
    { label: '새로 고침', click: async () => { await freshPage(); if (win) win.loadURL(pageURL()); } },
    { type: 'separator' },
    { label: '컴퓨터를 켤 때 자동 실행', type: 'checkbox', checked: auto,
      click: m => { app.setLoginItemSettings({ openAtLogin: m.checked }); st.autoSet = true; saveState(); } },
    { label: 'to do planner 앱 열기', click: () => shell.openExternal('https://todoplanner.pages.dev/') },
    { type: 'separator' },
    { label: '끝내기', click: () => app.quit() }
  ]);
}
function createTray() {
  const img = nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip('to do planner 위젯');
  tray.on('click', showWidget);
  tray.on('right-click', () => tray.popUpContextMenu(buildMenu()));
}

/* ---------- 시작 ---------- */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', showWidget);    // 이미 켜져 있으면 새로 띄우지 않고 위젯을 앞으로
  app.whenReady().then(() => {
    app.setAppUserModelId('dev.todoplanner.widget');
    st = Object.assign({ w: 380, h: 420, top: false, locked: false, look: 'glass' }, readState());
    // 처음 실행할 때 한 번: 컴퓨터를 켜면 자동으로 뜨게 (설치한 프로그램일 때만)
    if (!st.autoSet && app.isPackaged) { app.setLoginItemSettings({ openAtLogin: true }); st.autoSet = true; saveState(); }
    createTray();
    freshPage().then(createWindow);
  });
  app.on('window-all-closed', () => {});    // 창을 닫아도 알림 영역에 남는다 (끝내기는 메뉴에서)
}
