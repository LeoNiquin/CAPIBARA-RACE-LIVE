const { app, BrowserWindow, shell } = require('electron');

const RACE_URL = 'http://127.0.0.1:21213';
let mainWindow;

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function createWindow() {
  // The local server and TikTok connector run inside the packaged app.
  await import('./server.mjs');
  await wait(1200);

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#10251d',
    title: 'Capibara Race Live',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });

  await mainWindow.loadURL(RACE_URL);
  mainWindow.show();
}

app.whenReady().then(createWindow).catch(error => {
  console.error('No se pudo iniciar Capibara Race Live:', error);
  app.quit();
});

app.on('window-all-closed', () => app.quit());
