const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  onQueueUpdate: (callback) => {
    ipcRenderer.on('queue-update', (_event, position) => callback(position))
  }
})
