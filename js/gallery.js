const thumbnails = [...document.querySelectorAll('.features button')]
const preview = document.querySelector('#preview')
const enlarge = document.querySelector('.enlarge')
const viewer = document.querySelector('.viewer')
const full = viewer.querySelector('.photo img')
const photo = viewer.querySelector('.photo')
const zoom = viewer.querySelector('.zoom')
const caption = viewer.querySelector('.description')
const slides = [...thumbnails, ...document.querySelectorAll('.capture, .gallery-only img')]
const screenTitle = document.querySelector('#screen-title')
const screenCopy = document.querySelector('#screen-copy')
const screens = {
  table: [
    'Play by yourself',
    'Lin, Fong and Uncle Chan are computer players. They’ll wait while you figure out which tile you need to win.',
  ],
  coach: [screenTitle.textContent, screenCopy.textContent.trim()],
  daily: [
    'The daily hand',
    'The first puzzle of the day is the same for everyone. You need three faan to win this one. What would you discard?',
  ],
  cafe: [
    'Cat café tiles',
    'See the seven fish on the tile sticking up? That’s 7 Bamboo. For dots, count the cats.',
  ],
}
let selected = 0
let current = 0

function select(index) {
  selected = (index + thumbnails.length) % thumbnails.length
  const button = thumbnails[selected]
  preview.src = button.querySelector('img').getAttribute('src')
  preview.alt = button.dataset.alt
  const [title, copy] = screens[button.dataset.screen]
  screenTitle.textContent = title
  screenCopy.textContent = copy
  enlarge.setAttribute('aria-label', 'Enlarge screenshot. ' + preview.alt)
  thumbnails.forEach((item, i) => item.setAttribute('aria-pressed', i === selected))
}

function display(index) {
  current = (index + slides.length) % slides.length
  const slide = slides[current]
  const img = slide.querySelector('img') || slide
  resetZoom()
  full.src = img.getAttribute('src')
  full.alt = slide.dataset.alt || img.alt
  caption.textContent = `${current + 1} of ${slides.length} · ${full.alt}`
}

function resetZoom() {
  photo.classList.remove('zoomed')
  full.style.width = ''
  zoom.textContent = 'Zoom in'
}

// Keep a coach tip or the tapped tile in view even on a narrow phone.
function toggleZoom(x, y) {
  if (photo.classList.contains('zoomed')) return resetZoom()
  const width = full.clientWidth
  photo.classList.add('zoomed')
  full.style.width = Math.max(width * 1.8, Math.min(880, width * 2.2)) + 'px'
  photo.scrollLeft = x * full.clientWidth - photo.clientWidth / 2
  photo.scrollTop = y * full.clientHeight - photo.clientHeight / 2
  zoom.textContent = 'Zoom out'
}
zoom.onclick = () => toggleZoom(Number(slides[current].dataset.focus || 0.5), 0.5)
full.onclick = (e) => toggleZoom(e.offsetX / full.clientWidth, e.offsetY / full.clientHeight)

function openViewer(index) {
  display(index)
  viewer.showModal()
}

thumbnails.forEach((button, i) => {
  button.onclick = () => select(i)
})
select(thumbnails.findIndex((button) => button.getAttribute('aria-pressed') === 'true'))
enlarge.onclick = () => openViewer(selected)
document.querySelector('.all-screens').onclick = () => openViewer(0)
slides.forEach((button, i) => {
  if (button.classList.contains('capture')) button.onclick = () => openViewer(i)
})

viewer.querySelector('.close').onclick = () => viewer.close()
viewer.querySelector('.next').onclick = () => display(current + 1)
viewer.querySelector('.prev').onclick = () => display(current - 1)
viewer.onclick = (e) => {
  if (e.target === viewer || e.target === photo) viewer.close()
}
viewer.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') display(current - 1)
  if (e.key === 'ArrowRight') display(current + 1)
}

function onSwipe(surface, move) {
  let start
  surface.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null
    },
    { passive: true },
  )
  surface.addEventListener(
    'touchend',
    (event) => {
      if (!start || window.visualViewport?.scale > 1 || (viewer.open && photo.classList.contains('zoomed')))
        return
      const end = event.changedTouches[0]
      const x = end.clientX - start.clientX
      const y = end.clientY - start.clientY
      start = null
      if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(y)) move(x < 0 ? 1 : -1)
    },
    { passive: true },
  )
}
onSwipe(enlarge, (delta) => select(selected + delta))
onSwipe(full, (delta) => display(current + delta))

// Draw the arrow and circle once, when the Speed round row comes into view.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const practice = document.querySelector('.practice-shot')
  practice.classList.add('unmarked')
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      practice.classList.remove('unmarked')
      observer.disconnect()
    },
    { threshold: 0.85 },
  )
  observer.observe(practice.querySelector('.pointer'))
}
