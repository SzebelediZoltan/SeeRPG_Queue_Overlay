const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  onQueueUpdate: (callback) => {
    ipcRenderer.on('queue-update', (_event, position) => callback(position))
  },
  closeApp: () => {
    ipcRenderer.send('close-app')
  },
  openSettings: () => {
    ipcRenderer.send('open-settings')
  },
  setPosition: (position) => {
    ipcRenderer.send('set-position', position)
  },
  getPosition: () => {
    return ipcRenderer.invoke('get-position')
  },
  getSettings: () => {
    return ipcRenderer.invoke('get-settings')
  },
  setSettings: (updates) => {
    ipcRenderer.send('set-settings', updates)
  },
  toggleCollapsed: () => {
    ipcRenderer.send('toggle-collapsed')
  },
  onCollapsedChanged: (callback) => {
    ipcRenderer.on('collapsed-changed', (_event, collapsed) => callback(collapsed))
  }
})
