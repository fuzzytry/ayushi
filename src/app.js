const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

// Envelope can be opened from either the illustration or its text control.
function togglePostscript() {
  const open = !$('#envelope').classList.contains('open')
  $('#envelope').classList.toggle('open', open)
  $('#postscript-message').classList.toggle('visible', open)
  $('#postscript-message').setAttribute('aria-hidden', String(!open))
  $('#envelope').setAttribute('aria-expanded', String(open))
  $('#postscript-toggle').setAttribute('aria-expanded', String(open))
  $('#postscript-toggle span').textContent = open ? 'Fold it away' : 'Open this'
}
$('#envelope').addEventListener('click', togglePostscript)
$('#postscript-toggle').addEventListener('click', togglePostscript)

// Letter copy is revealed as each paragraph enters the reading area.
const letterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed')
      letterObserver.unobserve(entry.target)
    }
  })
}, { threshold: 0.22 })
$$('[data-letter-paragraph]').forEach((paragraph) => letterObserver.observe(paragraph))

// Open it: scroll to the photos.
$('#enter-button').addEventListener('click', () => {
  $('.hero').classList.add('hero-entered')
  $('#photos').scrollIntoView({ behavior: 'smooth' })
})

// Make a wish: a restrained warm flash, no sound, no pop-up.
$('#wish-button').addEventListener('click', () => {
  document.body.classList.add('wish-made')
  $('#wish-response').hidden = false
  $('#wish-button span').textContent = 'Wish sent'
  $('#wish-button').setAttribute('aria-pressed', 'true')
})

const galleryPhotos = $$('[data-photo]').map((button) => ({
  src: $('img', button).getAttribute('src'),
  alt: $('img', button).alt,
  caption: $('figcaption p', button.closest('figure')).textContent,
  trigger: button,
}))
const lightbox = $('#photo-lightbox')
let activePhoto = 0
let lastPhotoTrigger = null
function showPhoto(index) {
  activePhoto = (index + galleryPhotos.length) % galleryPhotos.length
  const photo = galleryPhotos[activePhoto]
  $('#lightbox-image').src = photo.src
  $('#lightbox-image').alt = photo.alt
  $('#lightbox-caption').textContent = photo.caption
  $('#lightbox-count').textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(galleryPhotos.length).padStart(2, '0')}`
}
$$('[data-photo]').forEach((button) => {
  button.addEventListener('click', () => {
    lastPhotoTrigger = button
    showPhoto(Number(button.dataset.photo))
    if (!lightbox.open) lightbox.showModal()
    $('#lightbox-close').focus()
  })
})
$('#lightbox-prev').addEventListener('click', () => showPhoto(activePhoto - 1))
$('#lightbox-next').addEventListener('click', () => showPhoto(activePhoto + 1))
$('#lightbox-close').addEventListener('click', () => lightbox.close())
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close()
})
lightbox.addEventListener('close', () => {
  $('#lightbox-image').removeAttribute('src')
  if (lastPhotoTrigger && document.contains(lastPhotoTrigger)) lastPhotoTrigger.focus()
})
document.addEventListener('keydown', (event) => {
  if (!lightbox.open) return
  if (event.key === 'ArrowLeft') showPhoto(activePhoto - 1)
  if (event.key === 'ArrowRight') showPhoto(activePhoto + 1)
})
let touchStartX = null
lightbox.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].clientX
}, { passive: true })
lightbox.addEventListener('touchend', (event) => {
  if (touchStartX === null) return
  const delta = event.changedTouches[0].clientX - touchStartX
  if (Math.abs(delta) > 48) showPhoto(activePhoto + (delta < 0 ? 1 : -1))
  touchStartX = null
}, { passive: true })
