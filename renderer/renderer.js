const positionEl = document.getElementById('position')
const btnSettings = document.getElementById('btn-settings')
const btnClose = document.getElementById('btn-close')

btnSettings.addEventListener('click', () => {
  window.electronAPI.openSettings()
})

btnClose.addEventListener('click', () => {
  window.electronAPI.closeApp()
})

window.electronAPI.onQueueUpdate((position) => {
  positionEl.textContent = position
})
