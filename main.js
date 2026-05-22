const { app, BrowserWindow } = require('electron');
const path = require('path');
const { initDatabase } = require('./src/database/db');
const { registerAuthHandlers } = require('./src/ipc/authHandlers');
const { registerMazeHandlers } = require('./src/ipc/mazeHandlers');
const { registerAdminHandlers } = require('./src/ipc/adminHandlers');
 
let mainWindow;
 
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    show: false,
    backgroundColor: '#080812',
    titleBarStyle: 'default'
  });
 
  mainWindow.loadFile('renderer/index.html');
 
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}
 
app.whenReady().then(async () => {
  await initDatabase();
  const { ipcMain } = require('electron');
  registerAuthHandlers(ipcMain);
  registerMazeHandlers(ipcMain);
  registerAdminHandlers(ipcMain);
  createWindow();
 
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
 
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
 
