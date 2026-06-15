const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { OCRReader } = require('./ocr-reader')

let mainWindow
let settingsWindow
let ocrReader

function createWindow () {
  mainWindow = new BrowserWindow({
    width: 240,
    height: 130,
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
    width: 400,
    height: 300,
    frame: true,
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

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (ocrReader) ocrReader.stop()
  app.quit()
})
