const ns = require('node-screenshots')
const Tesseract = require('tesseract.js')

const QUEUE_REGEX_HU = /(\d+)\s*j[aá]t[eé]kos/i
const QUEUE_REGEX_EN = /(\d+)\s*player/i
const FALLBACK_REGEX = /\b(\d+)\b/

const CROP_PCT = {
  left: 0.344,
  top: 0.37,
  width: 0.312,
  height: 0.26
}

class OCRReader {
  constructor (options = {}) {
    this.interval = options.interval || 8000
    this.lang = options.lang || 'hun'
    this.onUpdate = null
    this._timer = null
    this._running = false
    this._worker = null
  }

  onQueueUpdate (callback) {
    this.onUpdate = callback
  }

  async start () {
    console.log('[OCRReader] Starting with lang:', this.lang)
    try {
      this._worker = await Tesseract.createWorker(this.lang)
      console.log('[OCRReader] Worker created for lang:', this.lang)
    } catch (err) {
      console.error('[OCRReader] Failed to create worker for lang:', this.lang, err.message)
      console.log('[OCRReader] Retrying with fallback lang: hun')
      this.lang = 'hun'
      this._worker = await Tesseract.createWorker('hun')
      console.log('[OCRReader] Fallback worker created')
    }
    this._running = true
    this._tick()
  }

  updateInterval (ms) {
    this.interval = ms
    if (this._timer) {
      clearTimeout(this._timer)
      this._timer = setTimeout(() => this._tick(), ms)
    }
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
        }
      }
    }

    const monitors = ns.Monitor.all()
    const monitor = monitors.find(m => {
      try { return m.isPrimary() } catch { return false }
    }) || monitors[0]
    const cap = monitor.captureImageSync()
    return {
      img: cap.toPngSync(),
      crop: { left: 880, top: 400, width: 800, height: 280 }
    }
  }

  async _tick () {
    if (!this._running) return

    try {
      const { img, crop } = this._capture()

      const { data } = await this._worker.recognize(img, {
        rectangle: crop
      })

      const match = data.text.match(QUEUE_REGEX_HU) || data.text.match(QUEUE_REGEX_EN) || data.text.match(FALLBACK_REGEX)
      if (match) {
        const pos = parseInt(match[1], 10)
        if (!isNaN(pos) && this.onUpdate) {
          this.onUpdate(pos)
        }
      }
    } catch (err) {
      console.error('[OCRReader] Error:', err.message)
    }

    this._timer = setTimeout(() => this._tick(), this.interval)
  }

  stop () {
    console.log('[OCRReader] Stopping')
    this._running = false
    if (this._timer) clearTimeout(this._timer)
    if (this._worker) {
      this._worker.terminate()
      this._worker = null
    }
  }
}

module.exports = { OCRReader }
