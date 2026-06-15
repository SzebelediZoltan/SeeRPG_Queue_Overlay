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
  overlay.classList.toggle('connected', data.connected)
  overlay.classList.toggle('waiting', !data.connected)

  if (data.connected) {
    labelEl.textContent = 'Csatlakozva'
  } else {
    labelEl.textContent = 'Várakozás...'
  }

  if (data.position !== null) {
    positionEl.textContent = data.position
  } else {
    positionEl.textContent = '--'
  }
})

window.electronAPI.onCollapsedChanged((collapsed) => {
  overlay.classList.toggle('collapsed', collapsed)
  btnCollapse.innerHTML = collapsed ? '&#8853;' : '&#8722;'
})
