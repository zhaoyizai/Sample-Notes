import { BrowserWindow, screen } from 'electron';
import * as path from 'path';
import { getNote } from './database';

const noteWindows: Map<string, BrowserWindow> = new Map();

const MONOKAI_COLORS = [
  { primary: '#F92672', light: '#FFE4F0' },
  { primary: '#A6E22E', light: '#E8FFE4' },
  { primary: '#66D9EF', light: '#E4F8FF' },
  { primary: '#FD971F', light: '#FFF4E4' },
  { primary: '#E6DB74', light: '#FFFDE4' },
  { primary: '#AE81FF', light: '#F4E4FF' }
];

let managerWindow: BrowserWindow | null = null;

export function createManagerWindow(): BrowserWindow {
  const preloadPath = path.join(__dirname, '../preload/manager-preload.js');
  const htmlPath = path.join(__dirname, '../manager/manager.html');

  const win = new BrowserWindow({
    width: 400,
    height: 600,
    minWidth: 300,
    minHeight: 400,
    frame: false,
    transparent: false,
    resizable: true,
    title: '便签管理',
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(htmlPath);

  managerWindow = win;

  return win;
}

export function createNoteWindow(id: string, note: any): BrowserWindow {
  const existing = noteWindows.get(id);
  if (existing && !existing.isDestroyed()) {
    existing.focus();
    return existing;
  }

  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  let posX = note.posX || 100;
  let posY = note.posY || 100;

  if (posX + (note.width || 320) > screenWidth) {
    posX = Math.max(0, screenWidth - (note.width || 320) - 20);
  }
  if (posY + (note.height || 380) > screenHeight) {
    posY = Math.max(0, screenHeight - (note.height || 380) - 20);
  }

  const notePreloadPath = path.join(__dirname, '../preload/note-preload.js');
  const noteHtmlPath = path.join(__dirname, '../note/note.html');

  const win = new BrowserWindow({
    width: note.width || 320,
    height: note.height || 380,
    x: posX,
    y: posY,
    frame: false,
    transparent: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: true,
    webPreferences: {
      preload: notePreloadPath,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.setMinimumSize(250, 200);

  win.on('move', () => {
    if (!win.isDestroyed()) {
      const [x, y] = win.getPosition();
      const [w, h] = win.getSize();
      const { updateNote } = require('./database');
      updateNote(id, { posX: x, posY: y, width: w, height: h });
    }
  });

  win.on('resize', () => {
    if (!win.isDestroyed()) {
      const [x, y] = win.getPosition();
      const [w, h] = win.getSize();
      const { updateNote } = require('./database');
      updateNote(id, { posX: x, posY: y, width: w, height: h });
    }
  });

  win.on('closed', () => {
    noteWindows.delete(id);
  });

  win.loadFile(noteHtmlPath);

  win.webContents.on('did-finish-load', () => {
    win.webContents.send('note:init', { id, ...note, colors: MONOKAI_COLORS });
  });

  noteWindows.set(id, win);
  return win;
}

export function closeNoteWindow(id: string) {
  const win = noteWindows.get(id);
  if (win && !win.isDestroyed()) {
    win.close();
  }
  noteWindows.delete(id);
}

export function getAllNoteWindows(): Map<string, BrowserWindow> {
  return noteWindows;
}

export function getMonokaiColors() {
  return MONOKAI_COLORS;
}

export function getManagerWindow(): BrowserWindow | null {
  return managerWindow;
}
