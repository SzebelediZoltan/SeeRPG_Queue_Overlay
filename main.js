const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')
const { OCRReader } = require('./ocr-reader')

const WIN_W = 240
const WIN_H = 130
const MARGIN = 10

let mainWindow
let settingsWindow
let ocrReader
let currentPosition = 'top-right'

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
  currentPosition = position
  const coords = getCoords(position)
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setPosition(Math.round(coords.x), Math.round(coords.y))
  }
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
  applyPosition('top-right')

  ocrReader = new OCRReader()
  ocrReader.onQueueUpdate((position) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('queue-update', position)
    }
  })
  ocrReader.start()
}

function createSettingsWindow () {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus()
    return
  }

  settingsWindow = new BrowserWindow({
    width: 340,
    height: 280,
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
  return currentPosition
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (ocrReader) ocrReader.stop()
  app.quit()
})
