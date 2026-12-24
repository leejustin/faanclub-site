import { puzzle, explain } from './drills.js'
import { face, grouped } from './tiles.js'
import { nameOf } from './patterns.js'

const $ = (id) => document.getElementById(id)
const size = 10
const seconds = (ms) => (ms / 1000).toFixed(2) + 's'
let current,
  running = false,
  answered = false,
  limit = 0
let picks = [],
  startTime,
  tick,
  advance,
  hiddenAt
const hits = () => picks.filter((p) => p.correct).length

function ask() {
  answered = false
  current = puzzle()
  $('choices').innerHTML = current.hand
    .map((n) => `<button data-face="${n}" aria-label="Discard ${nameOf(n)}">${face(n)}</button>`)
    .join('')
  $('ask').textContent = 'Which tile would you discard?'
  $('reason').textContent = running
    ? 'Leave yourself one tile from a win.'
    : 'Try this hand first, or start a round below.'
  $('step').textContent = running ? `Hand ${picks.length + 1} / ${size}` : 'Warm-up'
  $('hits').textContent = running ? hits() + ' correct' : 'Untimed'
  $('advance').hidden = true
  $('clock').textContent = ''
  $('track').hidden = !running || !limit
  if (running) {
    startTime = performance.now()
    $('choices').firstElementChild.focus({ preventScroll: true })
    clock()
  }
}

function clock() {
  const elapsed = performance.now() - startTime
  if (limit && elapsed >= limit) return answer()
  $('clock').textContent = ((limit ? limit - elapsed : elapsed) / 1000).toFixed(1) + 's'
  if (limit) $('track').firstElementChild.style.transform = 'scaleX(' + (1 - elapsed / limit) + ')'
  tick = requestAnimationFrame(clock)
}

function answer(choice) {
  if (answered) return
  answered = true
  cancelAnimationFrame(tick)
  const elapsed = performance.now() - startTime
  if (running && limit && elapsed >= limit) choice = undefined
  const correct = choice === current.answer
  const late = choice === undefined
  for (const btn of $('choices').children) {
    const n = Number(btn.dataset.face)
    btn.disabled = true
    if (n === current.answer) btn.classList.add('right')
    else if (n === choice) btn.classList.add('wrong')
  }
  $('ask').textContent = correct
    ? 'That’s it!'
    : (late ? 'Time’s up. ' : '') + 'Discard ' + nameOf(current.answer) + '.'
  $('reason').textContent = explain(current)
  if (!running) return
  const ms = late ? limit : elapsed
  picks.push({ ...current, choice, correct, ms })
  $('clock').textContent = late ? '0.0s' : seconds(ms)
  if (late) $('track').firstElementChild.style.transform = 'scaleX(0)'
  $('hits').textContent = hits() + ' correct'
  $('advance').hidden = false
  $('next').textContent = picks.length === size ? 'See results' : 'Next hand →'
  $('next').focus({ preventScroll: true })
  if ($('auto').checked) advance = setTimeout(next, correct ? 1150 : 2150)
}

function next() {
  clearTimeout(advance)
  if (!running || !answered) return
  if (picks.length === size) finish()
  else ask()
}

function start() {
  limit = Number($('limit').value) * 1000
  running = true
  picks = []
  $('how').open = false
  $('results').hidden = $('settings').hidden = true
  $('stop').hidden = false
  $('drill').classList.remove('done')
  $('choices').hidden = false
  $('start').textContent = 'Play again'
  ask()
  $('drill').scrollIntoView({ block: 'nearest' })
}

function stop() {
  running = false
  clearTimeout(advance)
  cancelAnimationFrame(tick)
  $('stop').hidden = $('advance').hidden = $('track').hidden = true
  $('settings').hidden = false
}

function finish() {
  stop()
  $('drill').classList.add('done')
  $('choices').hidden = true
  $('hits').textContent = $('clock').textContent = ''
  $('step').textContent = limit ? limit / 1000 + ' seconds per hand' : 'No time limit'
  const correct = picks.filter((p) => p.correct)
  const avg = correct.reduce((sum, p) => sum + p.ms, 0) / (hits() || 1)
  $('ask').textContent = hits() + ' out of ' + size + ' correct'
  $('reason').textContent = hits()
    ? seconds(avg) +
      ' on average for correct picks. Fastest ' +
      seconds(Math.min(...correct.map((p) => p.ms))) +
      '.'
    : 'Try another round with no time limit.'
  const key = 'faan-club-speed-' + limit
  let note = ''
  try {
    const best = JSON.parse(localStorage.getItem(key))
    if (!best || hits() > best.hits || (hits() === best.hits && avg < best.avg)) {
      localStorage.setItem(key, JSON.stringify({ hits: hits(), avg }))
      if (best && hits()) note = 'New personal best!'
    } else if (best.hits) {
      note = `Personal best at this pace · ${Number(best.hits)}/10 in ${seconds(best.avg)} per correct pick`
    }
  } catch {
    /* Practice still works with browser storage disabled. */
  }
  $('results').hidden = false
  $('results').innerHTML =
    `<h2>Review your discards</h2><p>${note}</p>` +
    picks
      .map(
        (p, i) =>
          `<details class="review">
      <summary>Hand ${i + 1} · ${p.choice === undefined ? 'Time’s up' : p.correct ? 'Correct' : 'You chose ' + nameOf(p.choice)}
        <span>${p.choice === undefined ? '' : seconds(p.ms)}</span></summary>
      <div class="mini">${grouped([p.hand])}</div>
      <p><strong>Discard ${nameOf(p.answer)}.</strong> ${explain(p)}</p>
    </details>`,
      )
      .join('')
  $('start').focus({ preventScroll: true })
}

$('choices').onclick = (event) => {
  const button = event.target.closest('[data-face]')
  if (button) answer(Number(button.dataset.face))
}
$('start').onclick = start
$('next').onclick = next
$('stop').onclick = () => {
  stop()
  ask()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(advance)
    cancelAnimationFrame(tick)
    hiddenAt = performance.now()
  } else if (running && !answered && hiddenAt !== undefined) {
    startTime += performance.now() - hiddenAt
    clock()
  }
})
ask()

// A new face can appear on any timed hand. Load the deck during warm-up
// so the first appearance of a tile doesn't cost the player time.
$('start').disabled = true
const deck = Array.from({ length: 34 }, (_, n) => {
  const tile = new Image()
  tile.src = 'assets/tiles/' + n + '.svg'
  return tile.decode()
})
Promise.all(deck)
  .then(() => {
    $('start').disabled = false
  })
  .catch(() => {
    $('reason').textContent = 'Some tiles didn’t load. Reload the page to try again.'
  })
