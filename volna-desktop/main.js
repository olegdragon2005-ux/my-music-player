const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage } = require('electron');
const path = require('path');

let win, tray, pinned = true;
app.isQuitting = false;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => showWin());

function showWin() { if (win) { win.show(); win.focus(); } }

function createWindow() {
  win = new BrowserWindow({
    width: 440, height: 720, minWidth: 360, minHeight: 440,
    frame: false, show: false, backgroundColor: '#14101f',
    alwaysOnTop: true,
    icon: path.join(__dirname, 'app/icons/icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
      backgroundThrottling: false,            // музыка не тормозит, когда окно скрыто
      autoplayPolicy: 'no-user-gesture-required'
    }
  });
  win.setAlwaysOnTop(true, 'floating');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); // виден на всех рабочих столах
  win.loadFile(path.join(__dirname, 'app/index.html'));
  win.once('ready-to-show', () => win.show());
  win.on('close', e => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } });
}

function createTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'app/icons/icon-192.png')).resize({ width: 18, height: 18 });
  tray = new Tray(img);
  tray.setToolTip('Волна');
  const menu = () => Menu.buildFromTemplate([
    { label: 'Показать плеер', click: showWin },
    { label: 'Поверх всех окон', type: 'checkbox', checked: pinned, click: i => { pinned = i.checked; win.setAlwaysOnTop(pinned, 'floating'); } },
    { label: 'Запускать при входе в систему', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) },
    { type: 'separator' },
    { label: 'Выйти', click: () => { app.isQuitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu());
  tray.on('click', () => (win.isVisible() ? win.hide() : showWin()));
}

ipcMain.handle('toggle-pin', () => { pinned = !pinned; win.setAlwaysOnTop(pinned, 'floating'); return pinned; });
ipcMain.on('hide', () => win.hide());
ipcMain.on('quit', () => { app.isQuitting = true; app.quit(); });

app.whenReady().then(() => { createWindow(); createTray(); });
app.on('before-quit', () => { app.isQuitting = true; });
app.on('window-all-closed', () => {});
