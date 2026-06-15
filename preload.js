const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // IPC kapcsolatokat később adjuk hozzá
})
