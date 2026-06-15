const positionEl = document.getElementById('position')

window.electronAPI.onQueueUpdate((position) => {
  positionEl.textContent = position
})
