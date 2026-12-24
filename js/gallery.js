const thumbnails = [...document.querySelectorAll('.features button')]
const preview = document.querySelector('#preview')
const enlarge = document.querySelector('.enlarge')
const viewer = document.querySelector('.viewer')
const full = viewer.querySelector('img')
const photo = viewer.querySelector('.photo')
const zoom = viewer.querySelector('.zoom')
const caption = viewer.querySelector('.description')
const slides = [...thumbnails, ...document.querySelectorAll('.capture')]
const screens = {
  table: [
    'Can I play by myself?',
    'Sit down with three computer players and take your time. You can play offline, or start a table online and invite friends.',
  ],
  coach: [
    'Which tile should I let go?',
    'Tap Coach during a hand. You’ll see a suggestion, the reason behind it, and what else you could try.',
  ],
  daily: [
    'Got a minute?',
    'Each day there’s a fresh hand to try. See what the other players have thrown, then pick one tile to let go.',
  ],
  cafe: [
    'Are those little cats?',
    'Yes! In the Cat café set, cats take the place of dots and fish stand in for bamboo. The rules stay the same.',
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
  document.querySelector('#screen-title').textContent = title
  document.querySelector('#screen-copy').textContent = copy
  enlarge.setAttribute('aria-label', 'Enlarge screenshot. ' + preview.alt)
  thumbnails.forEach((item, i) => item.setAttribute('aria-pressed', i === selected))
}

function display(index) {
  current = (index + slides.length) % slides.length
  const slide = slides[current]
  const img = slide.querySelector('img')
  resetZoom()
  full.src = img.getAttribute('src')
  full.alt = slide.dataset.alt || img.alt
  caption.textContent = full.alt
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
