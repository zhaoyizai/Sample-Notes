const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getNote: (id) => ipcRenderer.invoke('notes:get', id),
  updateNote: (id, data) => ipcRenderer.invoke('notes:update', id, data),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  onNoteInit: (callback) => {
    ipcRenderer.on('note:init', (event, data) => callback(data));
  }
});