const btnClose = document.getElementById('btn-close-settings')
const posBtns = document.querySelectorAll('.pos-btn')
const sliderInterval = document.getElementById('slider-interval')
const intervalValue = document.getElementById('interval-value')
const sliderOpacity = document.getElementById('slider-opacity')
const opacityValue = document.getElementById('opacity-value')
const selectLanguage = document.getElementById('select-language')

btnClose.addEventListener('click', () => {
  window.close()
})

window.electronAPI.getSettings().then((settings) => {
  posBtns.forEach((btn) => {
    if (btn.dataset.pos === settings.overlayPosition) {
      btn.classList.add('active')
    }
    btn.addEventListener('click', () => {
      posBtns.forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')
      window.electronAPI.setPosition(btn.dataset.pos)
    })
  })

  const sec = Math.round(settings.ocrInterval / 1000)
  sliderInterval.value = sec
  intervalValue.textContent = sec + ' mp'

  sliderInterval.addEventListener('input', () => {
    const val = parseInt(sliderInterval.value, 10)
    intervalValue.textContent = val + ' mp'
  })
  sliderInterval.addEventListener('change', () => {
    const val = parseInt(sliderInterval.value, 10)
    window.electronAPI.setSettings({ ocrInterval: val * 1000 })
  })

  const pct = Math.round(settings.overlayOpacity * 100)
  sliderOpacity.value = pct
  opacityValue.textContent = pct + '%'

  sliderOpacity.addEventListener('input', () => {
    const val = parseInt(sliderOpacity.value, 10)
    opacityValue.textContent = val + '%'
  })
  sliderOpacity.addEventListener('change', () => {
    const val = parseInt(sliderOpacity.value, 10)
    window.electronAPI.setSettings({ overlayOpacity: val / 100 })
  })

  selectLanguage.value = settings.ocrLanguage
  selectLanguage.addEventListener('change', () => {
    window.electronAPI.setSettings({ ocrLanguage: selectLanguage.value })
  })
})
