const board = document.querySelector('.lesson')
const message = board.querySelector('#prompt')
const next = board.querySelector('.continue')
const rack = board.querySelector('.first-tiles')
const tiles = [...rack.querySelectorAll('button')]
const firstRow = tiles.map((button) => {
  const image = button.querySelector('img')
  return [image.getAttribute('src'), image.alt]
})

// Each of these five-tile examples teaches one decision, with no score or clock.
const lessons = [
  {
    // The first row is already in the HTML so it can appear immediately.
    tiles: firstRow,
    prompt: message.textContent,
    answers: [1, 4],
    hint: 'Find the two sitting cats.',
    progress: ['Now find its twin!'],
    success: 'That’s a pair!',
  },
  {
    tiles: [
      ['assets/lesson/puppies-0.svg', 'Puppy face'],
      ['assets/lesson/puppies-10.svg', 'Two bones'],
      ['assets/lesson/puppies-0.svg', 'Puppy face'],
      ['assets/lesson/puppies-9.svg', 'Sitting puppy'],
      ['assets/lesson/puppies-0.svg', 'Puppy face'],
    ],
    prompt: 'Tap three that match.',
    answers: [0, 2, 4],
    hint: 'Look for puppy faces.',
    progress: ['Two more faces!', 'One more puppy!'],
    success: 'Three alike make a pung!',
  },
  {
    tiles: [
      ['assets/lesson/garden-9.svg', 'Butterfly'],
      ['assets/lesson/garden-2.svg', 'Three flowers, three dots'],
      ['assets/lesson/garden-0.svg', 'One flower, one dot'],
      ['assets/lesson/garden-1.svg', 'Two flowers, two dots'],
      ['assets/tiles/31.svg', 'Red dragon'],
    ],
    prompt: 'Tap 1, 2, 3 flowers in order.',
    answers: [2, 3, 1],
    ordered: true,
    hint: 'Start with one flower.',
    progress: ['Now two flowers.', 'Now three flowers.'],
    success: 'That run is a chow!',
  },
  {
    tiles: [
      ['assets/lesson/dimsum-0.svg', 'Dumpling'],
      ['assets/lesson/dimsum-9.svg', 'Steamer'],
      ['assets/lesson/dimsum-19.svg', 'Teapot'],
      ['assets/lesson/dimsum-9.svg', 'Steamer'],
      ['assets/lesson/dimsum-0.svg', 'Dumpling'],
    ],
    prompt: 'Which tile has no match?',
    answers: [2],
    hint: 'There’s just one teapot.',
    success: 'Two pairs left!',
    discard: true,
  },
]

// The cat sits a little to the right of the middle tile.
function watch(index) {
  board.style.setProperty('--direction', [-1, -0.8, -0.45, 0.08, 0.7][index])
  board.toggleAttribute('data-watching', true)
}

function rest() {
  board.removeAttribute('data-watching')
}

rack.onpointerleave = (event) => {
  if (event.pointerType !== 'touch') rest()
}
rack.onfocusout = rest

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    board.toggleAttribute('data-paused', !entry.isIntersecting)
  })
  observer.observe(board)
}

let step = 0
let picked = []

function choose(index) {
  if (!next.hidden || picked.includes(index)) return
  watch(index)
  const lesson = lessons[step]
  const correct = lesson.ordered ? lesson.answers[picked.length] === index : lesson.answers.includes(index)
  if (!correct) {
    tiles[index].classList.add('nudge')
    message.textContent = (lesson.ordered && lesson.progress?.[picked.length - 1]) || lesson.hint
    return
  }
  picked.push(index)
  tiles[index].setAttribute('aria-pressed', 'true')
  if (picked.length < lesson.answers.length) {
    message.textContent = lesson.progress[picked.length - 1]
    return
  }

  message.textContent = lesson.success
  board.classList.add('complete')
  board.classList.toggle('discard', Boolean(lesson.discard))
  next.textContent = step === lessons.length - 1 ? 'Again ↻' : 'Next →'
  next.hidden = false
  if (tiles[index].matches(':focus-visible')) next.focus({ preventScroll: true })
  tiles.forEach((button) => (button.disabled = true))
}

tiles.forEach((button, index) => {
  button.onfocus = button.onpointerenter = () => watch(index)
  button.onclick = () => choose(index)
  button.onanimationend = () => button.classList.remove('nudge')
})
next.onclick = () => {
  const usingKeyboard = next.matches(':focus-visible')
  step = (step + 1) % lessons.length
  picked = []
  board.classList.remove('complete', 'discard')
  rest()
  next.hidden = true
  const lesson = lessons[step]
  message.textContent = lesson.prompt
  tiles.forEach((button, index) => {
    button.setAttribute('aria-pressed', 'false')
    button.disabled = false
    const img = button.querySelector('img')
    const [src, label] = lesson.tiles[index]
    img.src = src
    img.alt = label
  })
  if (usingKeyboard) tiles[0].focus({ preventScroll: true })
}
