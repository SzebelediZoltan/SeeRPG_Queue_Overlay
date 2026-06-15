const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')
const { OCRReader } = require('./ocr-reader')
const { SettingsStore } = require('./settings-store')

const WIN_W = 240
const WIN_H = 130
const MARGIN = 10

let mainWindow
let settingsWindow
let ocrReader
let settingsStore

function getCoords (position) {
  const workArea = screen.getPrimaryDisplay().workArea
  const margin = MARGIN
  switch (position) {
    case 'top-left':
      return { x: margin, y: margin }
    case 'bottom-left':
      return { x: margin, y: workArea.height - WIN_H - margin }
    case 'bottom-right':
      return { x: workArea.width - WIN_W - margin, y: workArea.height - WIN_H - margin }
    default:
      return { x: workArea.width - WIN_W - margin, y: margin }
  }
}

function applyPosition (position) {
  settingsStore.set('overlayPosition', position)
  const coords = getCoords(position)
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setPosition(Math.round(coords.x), Math.round(coords.y))
  }
}

function applyOpacity (opacity) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setOpacity(opacity)
  }
}

function restartOCR (options) {
  if (ocrReader) ocrReader.stop()
  ocrReader = new OCRReader(options)
  ocrReader.onQueueUpdate((position) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('queue-update', position)
    }
  })
  ocrReader.start()
}

function createWindow () {
  mainWindow = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile('renderer/index.html')
  mainWindow.setIgnoreMouseEvents(false)

  const savedPos = settingsStore.get('overlayPosition')
  applyPosition(savedPos)
  applyOpacity(settingsStore.get('overlayOpacity'))

  const interval = settingsStore.get('ocrInterval')
  const lang = settingsStore.get('ocrLanguage')
  restartOCR({ interval, lang })
}

function createSettingsWindow () {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus()
    return
  }

  settingsWindow = new BrowserWindow({
    width: 340,
    height: 340,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    parent: mainWindow,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  settingsWindow.loadFile('renderer/settings.html')
  settingsWindow.setIgnoreMouseEvents(false)

  settingsWindow.on('closed', () => {
    settingsWindow = null
  })
}

ipcMain.on('close-app', () => {
  if (ocrReader) ocrReader.stop()
  app.quit()
})

ipcMain.on('open-settings', () => {
  createSettingsWindow()
})

ipcMain.on('set-position', (_event, position) => {
  applyPosition(position)
})

ipcMain.handle('get-position', () => {
  return settingsStore.get('overlayPosition')
})

ipcMain.handle('get-settings', () => {
  return settingsStore.getAll()
})

ipcMain.on('set-settings', (_event, updates) => {
  settingsStore.setAll(updates)

  if (updates.overlayPosition) applyPosition(updates.overlayPosition)
  if (updates.overlayOpacity) applyOpacity(updates.overlayOpacity)
  if (updates.ocrInterval || updates.ocrLanguage) {
    const interval = updates.ocrInterval || settingsStore.get('ocrInterval')
    const lang = updates.ocrLanguage || settingsStore.get('ocrLanguage')
    restartOCR({ interval, lang })
  }
})

app.whenReady().then(() => {
  settingsStore = new SettingsStore(app.getPath('userData'))
  createWindow()
})

app.on('window-all-closed', () => {
  if (ocrReader) ocrReader.stop()
  app.quit()
})
