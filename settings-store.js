const fs = require('fs')
const path = require('path')

const DEFAULTS = {
  ocrInterval: 8000,
  ocrLanguage: 'hun',
  overlayOpacity: 0.85,
  overlayPosition: 'top-right'
}

class SettingsStore {
  constructor (userDataPath) {
    this.filePath = path.join(userDataPath, 'settings.json')
    this._data = null
  }

  _load () {
    if (this._data) return
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8')
      this._data = { ...DEFAULTS, ...JSON.parse(raw) }
    } catch {
      this._data = { ...DEFAULTS }
    }
  }

  _save () {
    fs.writeFileSync(this.filePath, JSON.stringify(this._data, null, 2), 'utf-8')
  }

  get (key) {
    this._load()
    return this._data[key]
  }

  getAll () {
    this._load()
    return { ...this._data }
  }

  set (key, value) {
    this._load()
    this._data[key] = value
    this._save()
  }

  setAll (updates) {
    this._load()
    Object.assign(this._data, updates)
    this._save()
  }
}

module.exports = { SettingsStore }
