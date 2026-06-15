const positionEl = document.getElementById('position')
const labelEl = document.getElementById('label')
const btnSettings = document.getElementById('btn-settings')
const btnClose = document.getElementById('btn-close')
const btnCollapse = document.getElementById('btn-collapse')
const overlay = document.getElementById('overlay')

btnSettings.addEventListener('click', () => {
  window.electronAPI.openSettings()
})

btnClose.addEventListener('click', () => {
  window.electronAPI.closeApp()
})

btnCollapse.addEventListener('click', () => {
  window.electronAPI.toggleCollapsed()
})

window.electronAPI.onOverlayUpdate((data) => {
  if (data.inGame) {
    overlay.classList.remove('waiting')
    overlay.classList.add('connected')
    labelEl.textContent = 'Csatlakozva'
    positionEl.textContent = ''
  } else if (data.connected) {
    overlay.classList.remove('connected', 'waiting')
    labelEl.textContent = 'Pozíció'
    positionEl.textContent = data.position !== null ? data.position : '--'
  } else {
    overlay.classList.remove('connected')
    overlay.classList.add('waiting')
    labelEl.textContent = 'Várakozás...'
    positionEl.textContent = '--'
  }
})

window.electronAPI.onCollapsedChanged((collapsed) => {
  overlay.classList.toggle('collapsed', collapsed)
  btnCollapse.innerHTML = collapsed ? '&#8853;' : '&#8722;'
})
