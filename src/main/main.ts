import { app, BrowserWindow, ipcMain, Menu, Tray } from 'electron';
import * as path from 'path';
import { initDatabase, getAllNotes, createNote, deleteNote, updateNote, getNote } from './database';
import { createManagerWindow, createNoteWindow, closeNoteWindow, getAllNoteWindows, getManagerWindow } from './window-manager';

let managerWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (managerWindow) {
      managerWindow.show();
      managerWindow.focus();
    }
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  initDatabase();
  setupTray();
  setupIpcHandlers();
  managerWindow = createManagerWindow();

  managerWindow.on('close', (e) => {
    e.preventDefault();
    managerWindow!.hide();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      managerWindow = createManagerWindow();
    }
  });
});

app.on('window-all-closed', () => {
});

function setupTray() {
  const iconPath = path.join(__dirname, '../icon.ico');
  tray = new Tray(iconPath);
  tray.setToolTip('便签');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示管理',
      click: () => {
        if (managerWindow) {
          managerWindow.show();
          managerWindow.focus();
        }
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        if (managerWindow && !managerWindow.isDestroyed()) {
          managerWindow.removeAllListeners('close');
          managerWindow.destroy();
        }
        const noteWins = getAllNoteWindows();
        for (const [id, win] of noteWins) {
          if (!win.isDestroyed()) win.destroy();
        }
        noteWins.clear();
        tray!.destroy();
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (managerWindow) {
      managerWindow.show();
      managerWindow.focus();
    }
  });
}

function setupIpcHandlers() {
  ipcMain.handle('notes:getAll', async () => {
    return getAllNotes();
  });

  ipcMain.handle('notes:create', async (_, title: string) => {
    return createNote(title);
  });

  ipcMain.handle('notes:delete', async (_, id: string) => {
    closeNoteWindow(id);
    return deleteNote(id);
  });

  ipcMain.handle('notes:get', async (_, id: string) => {
    return getNote(id);
  });

  ipcMain.handle('notes:update', async (_, id: string, data: any) => {
    const result = updateNote(id, data);
    if (result) {
      const mgr = getManagerWindow();
      if (mgr && !mgr.isDestroyed()) {
        mgr.webContents.send('notes:updated', getAllNotes());
      }
    }
    return result;
  });

  ipcMain.handle('window:openNote', async (_, id: string) => {
    const note = getNote(id);
    if (note) {
      createNoteWindow(id, note);
    }
    return true;
  });

  ipcMain.handle('window:closeNote', async (_, id: string) => {
    closeNoteWindow(id);
    return true;
  });

  ipcMain.handle('window:minimize', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.minimize();
    return true;
  });

  ipcMain.handle('window:close', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.close();
    return true;
  });

  ipcMain.handle('window:hide', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.hide();
    return true;
  });
}
