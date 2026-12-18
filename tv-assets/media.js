(() => {
  // If a WebP request fails, try the original img fallback once. The cover also has an embedded preview.
  document.querySelectorAll('picture img, .phone-code img, .brand img').forEach(image => {
    const container = image.parentElement
    function recover() {
      const source = Array.from(container.querySelectorAll('source')).find(
        item => !item.media || window.matchMedia(item.media).matches
      )
      if (source) {
        source.remove()
      } else if (image.classList.contains('room')) {
        image.style.visibility = 'hidden'
      } else if (container.classList.contains('brand')) {
        image.hidden = true
      } else {
        container.hidden = true
      }
    }
    image.addEventListener('error', recover)
    image.addEventListener('load', () => { image.style.visibility = '' })
    if (image.complete && !image.naturalWidth) recover()
  })
})()
