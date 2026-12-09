/* VСмске для macOS (и Windows): окно с сайтом соцсети VСмске (nlponae269.github.io/vsmske). */
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const { SITE, isSite, googleExternal, authReturn } = require('./links');

let win = null;
let pending = null;      // ссылка vsmske://, пришедшая до того, как окно открылось

// ссылки vsmske:// (возврат после входа через Google) открывают эту программу
if (process.defaultApp) app.setAsDefaultProtocolClient('vsmske', process.execPath, [path.resolve(process.argv[1] || '.')]);
else app.setAsDefaultProtocolClient('vsmske');

function openDeep(link) {
  const url = authReturn(link);
  if (!url) return;
  if (!win) { pending = url; return; }
  win.loadURL(url);
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 560,
    title: 'VСмске', icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#F3F4FB', show: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false },
  });
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', e => { e.preventDefault(); win.setTitle('VСмске'); });

  const wc = win.webContents;
  // переходы: сайт — здесь, вход через Google и чужие ссылки — в обычном браузере
  wc.on('will-navigate', (e, url) => {
    if (isSite(url)) return;
    e.preventDefault();
    shell.openExternal(googleExternal(url) || url);
  });
  // новые окна (ссылки «в новой вкладке», окно входа Firebase) не открываем:
  // без окна сайт сам переходит на вход через Google обычным переходом — его ловит will-navigate
  wc.setWindowOpenHandler(({ url }) => {
    if (!/firebaseapp\.com\/__\/auth\//.test(url)) shell.openExternal(googleExternal(url) || url);
    return { action: 'deny' };
  });
  // клавиши без меню: F5 / Ctrl+R — обновить, F11 — во весь экран, Alt+← — назад
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F5' || (i.control && i.key.toLowerCase() === 'r')) { wc.reload(); e.preventDefault(); }
    else if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.alt && i.key === 'ArrowLeft' && wc.canGoBack()) { wc.goBack(); e.preventDefault(); }
  });
  // без интернета — понятная страница вместо пустого окна
  wc.on('did-fail-load', (_e, code, _d, url, main) => {
    if (!main || code === -3) return;      // -3 — переход отменён (это мы сами)
    wc.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(offlinePage(url)));
  });

  win.loadURL(pending || SITE);
  pending = null;
  win.on('closed', () => { win = null; });
}

function offlinePage(url) {
  return `<!doctype html><meta charset="utf-8"><title>VСмске</title><style>html,body{height:100%;margin:0;background:#F3F4FB;color:#121331;font:16px system-ui,sans-serif;display:grid;place-items:center;text-align:center}
  button{margin-top:18px;height:44px;padding:0 22px;border:0;border-radius:999px;background:linear-gradient(135deg,#3B6BFF,#8B3DFF);color:#fff;font:600 15px system-ui;cursor:pointer}p{color:#646887}</style>
  <div><div style="font-size:56px">📡</div><h2>Нет интернета</h2><p>VСмске откроется, как только связь появится</p>
  <button onclick="location.href=${JSON.stringify(isSite(url || '') ? url : SITE)}">Ещё раз</button></div>`;
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  // второй запуск (в том числе по ссылке vsmske://) — в уже открытое окно
  app.on('second-instance', (_e, argv) => {
    const link = argv.find(a => a.startsWith('vsmske://'));
    if (link) openDeep(link);
    else if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    const link = process.argv.find(a => a.startsWith('vsmske://'));
    if (link) pending = authReturn(link);
    createWindow();
  });
  // macOS: ссылки vsmske:// приходят событием open-url (а не в аргументах, как на Windows); окно закрыли — программа остаётся в Доке
  app.on('open-url', (e, url) => { e.preventDefault(); openDeep(url); });
  app.on('activate', () => { if (!win && app.isReady()) createWindow(); });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
