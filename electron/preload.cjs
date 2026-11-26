const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ergoSculptStorage', {
  loadSettings: () => ipcRenderer.invoke('ergosculpt:load-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('ergosculpt:save-settings', settings),
});
