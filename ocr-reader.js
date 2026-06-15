const ns = require('node-screenshots')
const Tesseract = require('tesseract.js')

const QUEUE_REGEX = /(\d+)\s*j[aá]t[eé]kos/i

class OCRReader {
  constructor (options = {}) {
    this.interval = options.interval || 8000
    this.onUpdate = null
    this._timer = null
    this._running = false
    this._worker = null
    this._crop = options.crop || { left: 880, top: 400, width: 800, height: 280 }
  }

  onQueueUpdate (callback) {
    this.onUpdate = callback
  }

  async start () {
    this._worker = await Tesseract.createWorker('hun')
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
      return cap.toPngSync()
    }

    const monitors = ns.Monitor.all()
    const monitor = monitors.find(m => {
      try { return m.isPrimary() } catch { return false }
    }) || monitors[0]
    const cap = monitor.captureImageSync()
    return cap.toPngSync()
  }

  async _tick () {
    if (!this._running) return

    try {
      const img = this._capture()

      const { data } = await this._worker.recognize(img, {
        rectangle: this._crop
      })

      const match = data.text.match(QUEUE_REGEX)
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
    this._running = false
    if (this._timer) clearTimeout(this._timer)
    if (this._worker) {
      this._worker.terminate()
      this._worker = null
    }
  }
}

module.exports = { OCRReader }
