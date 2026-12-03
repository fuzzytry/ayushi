// craft.js — additive behaviour layered over app.js. No dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s))
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Flowers bloom once, when they arrive on screen (hero ones are staggered by CSS delay).
  const bloomObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('in')
      bloomObserver.unobserve(e.target)
    })
  }, { threshold: 0.25 })
  $$('.flower-svg:not(.vf)').forEach((flower, i) => {
    if (!flower.classList.contains('hf')) flower.style.setProperty('--d', `${(i % 3) * 0.18}s`)
    bloomObserver.observe(flower)
  })

  // Prints settle onto the page as they scroll in, like they were just laid down.
  if (!calm) {
    const printObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('settled')
        printObserver.unobserve(e.target)
      })
    }, { threshold: 0.12 })
    $$('.spread > figure').forEach((fig) => { fig.classList.add('pre'); printObserver.observe(fig) })
  }

  // The garden: tap anywhere and a hibiscus blooms there. They fade away on their own.
  const garden = $('.garden-illustration')
  const note = $('#bloom-message')
  let planted = 0
  garden?.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return
    const box = garden.getBoundingClientRect()
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 200 200')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('class', 'planted')
    svg.style.left = `${event.clientX - box.left}px`
    svg.style.top = `${event.clientY - box.top}px`
    svg.style.rotate = `${Math.round(Math.random() * 60 - 30)}deg`
    svg.innerHTML = '<g class="fl"><use href="#hibiscus"/></g>'
    garden.appendChild(svg)
    window.setTimeout(() => svg.remove(), 14000)
    if (++planted === 1 && note) {
      note.classList.add('visible')
      window.setTimeout(() => note.classList.remove('visible'), 2400)
    }
    while ($$('.planted', garden).length > 14) $('.planted', garden).remove()
  })

  // Photo viewer: fade each photo in once decoded, and warm up its neighbours.
  const img = $('#lightbox-image')
  if (img) {
    new MutationObserver(() => {
      img.classList.remove('ready')
      const src = img.getAttribute('src')
      if (!src) return
      const all = $$('[data-photo] img').map((p) => p.getAttribute('src'))
      const at = all.indexOf(src)
      ;[at - 1, at + 1].forEach((n) => { if (all[n]) new Image().src = all[n] })
    }).observe(img, { attributes: true, attributeFilter: ['src'] })
    img.addEventListener('load', () => img.classList.add('ready'))
    if (calm) img.classList.add('ready')
  }

  // The vine grows as you read, and blooms at the quarter marks.
  const path = $('.vine path'); const vf = $$('.vf')
  const grow = () => {
    const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
    path.style.strokeDashoffset = 1000 * (1 - p)
    vf.forEach((f, i) => f.classList.toggle('in', p > 0.08 + i * 0.26))
  }
  let ticking = false
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { grow(); ticking = false }) } }, { passive: true })
  grow()

  // Petals: a quiet trail behind the mouse, a bloom wherever you tap, a shower on the wish.
  if (!calm) {
    const layer = document.createElement('div'); layer.className = 'petal-layer'; document.body.appendChild(layer)
    const bloom = (x, y, size, burst) => {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      s.setAttribute('viewBox', '0 0 200 200'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'planted' + (burst ? ' burst' : ''))
      s.style.cssText = `left:${x}px;top:${y}px;--s:${size}px;rotate:${Math.round(Math.random() * 80 - 40)}deg;` + (burst ? `--dx:${Math.round(Math.random() * 520 - 260)}px;--dy:${Math.round(Math.random() * 420 - 300)}px` : '')
      s.innerHTML = `<g class="fl"><use href="#${Math.random() < 0.35 ? 'lily' : 'hibiscus'}"/></g>`
      layer.appendChild(s); setTimeout(() => s.remove(), burst ? 2900 : 5000)
      while (layer.children.length > 40) layer.firstChild.remove()
    }
    let lx = 0, ly = 0
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 120) return
      lx = e.clientX; ly = e.clientY; bloom(lx, ly, 30 + Math.random() * 22)
    }, { passive: true })
    addEventListener('pointerdown', (e) => { if (!e.target.closest('button, a, dialog')) bloom(e.clientX, e.clientY, 52 + Math.random() * 30) })
    $('#wish-button')?.addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect()
      for (let i = 0; i < 26; i++) setTimeout(() => bloom(r.left + r.width / 2, r.top + r.height / 2, 38 + Math.random() * 46, true), i * 40)
    })
  }
})()
