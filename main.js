const { app, BrowserWindow } = require('electron')
const { OCRReader } = require('./ocr-reader')

let mainWindow
let ocrReader

function createWindow () {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 100,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: require('path').join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile('renderer/index.html')

  mainWindow.setIgnoreMouseEvents(true)

  ocrReader = new OCRReader()
  ocrReader.onQueueUpdate((position) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('queue-update', position)
    }
  })
  ocrReader.start()
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (ocrReader) ocrReader.stop()
  app.quit()
})
