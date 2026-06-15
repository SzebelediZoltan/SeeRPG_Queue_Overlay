const positionEl = document.getElementById('position')
const btnSettings = document.getElementById('btn-settings')
const btnClose = document.getElementById('btn-close')
const btnCollapse = document.getElementById('btn-collapse')
const overlay = document.getElementById('overlay')
const topBar = document.getElementById('top-bar')
const label = document.getElementById('label')

btnSettings.addEventListener('click', () => {
  window.electronAPI.openSettings()
})

btnClose.addEventListener('click', () => {
  window.electronAPI.closeApp()
})

btnCollapse.addEventListener('click', () => {
  window.electronAPI.toggleCollapsed()
})

window.electronAPI.onQueueUpdate((position) => {
  positionEl.textContent = position
})

window.electronAPI.onCollapsedChanged((collapsed) => {
  overlay.classList.toggle('collapsed', collapsed)
})
