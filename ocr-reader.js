const ns = require('node-screenshots')
const Tesseract = require('tesseract.js')
const { execSync } = require('child_process')

const QUEUE_REGEX_HU = /(\d+)\s*j[aá]t[eé]kos/i
const QUEUE_REGEX_EN = /(\d+)\s*player/i
const FALLBACK_REGEX = /\b(\d+)\b/

const CROP_PCT = {
  left: 0.344,
  top: 0.37,
  width: 0.312,
  height: 0.26
}

function isGtaRunning () {
  try {
    const out = execSync('tasklist /FI "IMAGENAME eq GTA5.exe" /NH', {
      encoding: 'utf-8',
      timeout: 2000
    })
    return out.includes('GTA5.exe')
  } catch {
    return false
  }
}

class OCRReader {
  constructor (options = {}) {
    this.interval = options.interval || 8000
    this.lang = options.lang || 'hun'
    this._callback = null
    this._timer = null
    this._running = false
    this._worker = null
  }

  onUpdate (callback) {
    this._callback = callback
  }

  async start () {
    try {
      this._worker = await Tesseract.createWorker(this.lang)
    } catch (err) {
      this.lang = 'hun'
      this._worker = await Tesseract.createWorker('hun')
    }
    this._running = true
    this._tick()
  }

  _capture () {
    const windows = ns.Window.all()
    const fivem = windows.find(w => {
      try { return w.title().includes('FiveM') } catch { return false }
    })

    if (fivem && !fivem.isMinimized()) {
      const cap = fivem.captureImageSync()
      const w = fivem.width()
      const h = fivem.height()
      return {
        img: cap.toPngSync(),
        crop: {
          left: Math.round(w * CROP_PCT.left),
          top: Math.round(h * CROP_PCT.top),
          width: Math.round(w * CROP_PCT.width),
          height: Math.round(h * CROP_PCT.height)
        },
        fromFivem: true
      }
    }

    const monitors = ns.Monitor.all()
    const monitor = monitors.find(m => {
      try { return m.isPrimary() } catch { return false }
    }) || monitors[0]
    const cap = monitor.captureImageSync()
    return {
      img: cap.toPngSync(),
      crop: { left: 880, top: 400, width: 800, height: 280 },
      fromFivem: false
    }
  }

  async _tick () {
    if (!this._running) return

    let connected = false
    let inGame = false
    let position = null

    try {
      const result = this._capture()
      connected = result.fromFivem

      if (connected) {
        inGame = isGtaRunning()

        if (!inGame) {
          const { data } = await this._worker.recognize(result.img, {
            rectangle: result.crop
          })
          const match = data.text.match(QUEUE_REGEX_HU) || data.text.match(QUEUE_REGEX_EN) || data.text.match(FALLBACK_REGEX)
          if (match) {
            const pos = parseInt(match[1], 10)
            if (!isNaN(pos)) position = pos
          }
        }
      }
    } catch (err) {
      console.error('[OCRReader] Error:', err.message)
    }

    if (this._callback) {
      this._callback({ connected, inGame, position })
    }

    this._timer = setTimeout(() => this._tick(), this.interval)
  }

  stop () {
    this._running = false
    if (this._timer) clearTimeout(this._timer)
    if (this._worker) {
      this._worker.terminate()
      this._worker = null
    }
  }
}

module.exports = { OCRReader }
