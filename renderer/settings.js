const btnClose = document.getElementById('btn-close-settings')
const posBtns = document.querySelectorAll('.pos-btn')

btnClose.addEventListener('click', () => {
  window.close()
})

window.electronAPI.getPosition().then((current) => {
  posBtns.forEach((btn) => {
    if (btn.dataset.pos === current) {
      btn.classList.add('active')
    }
    btn.addEventListener('click', () => {
      posBtns.forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')
      window.electronAPI.setPosition(btn.dataset.pos)
    })
  })
})
