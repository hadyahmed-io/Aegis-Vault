import { app, BrowserWindow } from 'electron';
import path from 'path';
import { registerIpcHandlers } from './ipc/handlers';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  registerIpcHandlers();

  // Create with show: false first so Windows SW_HIDE inheritance from parent console doesn't swallow ShowWindow
  mainWindow = new BrowserWindow({
    width: 1638,
    height: 922,
    minWidth: 1200,
    minHeight: 760,
    title: 'Aegis Vault',
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    },
    backgroundColor: '#060A15',
    autoHideMenuBar: true,
    show: false
  });

  const indexPath = path.join(__dirname, '../../dist/index.html');

  const forceShowWindow = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.show();
    mainWindow.restore();
    mainWindow.center();
    mainWindow.moveTop();
    mainWindow.setAlwaysOnTop(true);
    mainWindow.focus();
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setAlwaysOnTop(false);
      }
    }, 800);
  };

  mainWindow.once('ready-to-show', () => {
    forceShowWindow();
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL).then(() => forceShowWindow());
  } else {
    mainWindow.loadFile(indexPath).then(() => forceShowWindow());
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
