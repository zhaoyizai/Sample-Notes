const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAllNotes: () => ipcRenderer.invoke('notes:getAll'),
  createNote: (title) => ipcRenderer.invoke('notes:create', title),
  deleteNote: (id) => ipcRenderer.invoke('notes:delete', id),
  openNote: (id) => ipcRenderer.invoke('window:openNote', id),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  onNotesUpdated: (callback) => {
    ipcRenderer.on('notes:updated', (_, notes) => callback(notes));
  }
});
