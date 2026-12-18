(() => {
  // If a WebP request fails, try the JPEG once. The cover also has an embedded preview.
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

  const guide = document.getElementById('install')
  const shortcuts = Array.from(guide.querySelectorAll('.method-picker a'))
  const methods = Array.from(guide.querySelectorAll('.method'))
  function select(id) {
    methods.forEach(method => { method.hidden = method.id !== id })
    shortcuts.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }
  function follow() {
    const target = document.getElementById(location.hash.slice(1))
    if (target && methods.includes(target)) {
      select(target.id)
      guide.scrollIntoView()
    } else if (target && target.tagName === 'DETAILS') {
      target.open = true
      target.scrollIntoView()
    }
  }
  guide.classList.add('interactive')
  select('from-tv')
  follow()
  window.addEventListener('hashchange', follow)

  // The links also work as normal fragment navigation without JS.
  document.querySelectorAll('a[href^="#from-"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      select(link.hash.slice(1))
      history.replaceState(null, '', link.hash)
      if (!shortcuts.includes(link) || guide.getBoundingClientRect().top < -100) {
        shortcuts.find(item => item.hash === link.hash).focus({preventScroll:true})
        guide.scrollIntoView()
      }
    })
  })
  shortcuts.forEach((link, index) => {
    link.addEventListener('keydown', event => {
      const delta = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
      if (!delta) return
      event.preventDefault()
      const next = shortcuts[(index + delta + shortcuts.length) % shortcuts.length]
      next.focus()
      next.click()
    })
  })

  const copy = guide.querySelector('.copy-address')
  const address = guide.querySelector('.tv-url bdi')
  const status = guide.querySelector('.tv-url [role="status"]')
  let timeout
  if (navigator.clipboard) {
    copy.hidden = false
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('https://' + address.textContent)
        status.textContent = copy.dataset.copied
        clearTimeout(timeout)
        timeout = setTimeout(() => { status.textContent = '' }, 2500)
      } catch {
        const range = document.createRange()
        range.selectNodeContents(address)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      }
    })
  }
})()
