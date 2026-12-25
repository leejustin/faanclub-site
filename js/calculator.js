import { patterns, example, nameOf, winds, suits, chow, pung, kong } from './patterns.js'
import { allTiles, count, sorted, scoreHand } from './score.js'
import { range, face, faces, names, grouped, scoreLines } from './tiles.js'

const $ = (id) => document.getElementById(id)
const fields = $('rules').elements
for (const field of [fields.seat, fields.round]) {
  winds.forEach((name, i) => field.add(new Option(name, i)))
}
const empty = () => ({ tiles: [], melds: [], flowers: [] })
const history = []
let hand = empty()
let mode = 'tile'
const used = () => hand.tiles.length + 3 * hand.melds.length
const modes = {
  tile: 'Tap once for each tile. For a set you called, pick Chow, Pung or Kong first.',
  chow: 'Tap the lowest tile in the run. For 4, 5 and 6 of bamboo, tap 4 Bamboo.',
  pung: 'Tap the tile once to add all three face up.',
  kong: 'Tap once to add all four face up. A kong takes up three spaces in your hand.',
  concealed: 'If you drew all four yourself, tap the tile once to add the whole kong.',
}

function load(state) {
  hand = state
  for (const key of ['seat', 'round', 'minimum', 'win'])
    fields[key].value = state[key] ?? (key === 'win' ? 'discard' : 0)
  for (const key of ['countFlowers', 'sevenPairs', 'last']) fields[key].checked = !!state[key]
  mode = 'tile'
  render()
}

function current() {
  return {
    ...hand,
    seat: Number(fields.seat.value),
    round: Number(fields.round.value),
    win: fields.win.value,
    last: fields.last.checked,
    minimum: Number(fields.minimum.value),
    countFlowers: fields.countFlowers.checked,
    sevenPairs: fields.sevenPairs.checked,
  }
}

function remember() {
  history.push(structuredClone(current()))
  if (history.length > 50) history.shift()
}

function options(n) {
  if (mode === 'tile') return [n]
  if (mode === 'chow') return n < 27 && n % 9 < 7 ? chow(n) : []
  return mode === 'pung' ? pung(n) : kong(n)
}

function score() {
  const state = current()
  const need = 14 - used()
  const result = scoreHand(state)
  let help = ''
  if (state.win === 'replacement' && !state.melds.some((m) => m.tiles.length === 4)) {
    help = 'Add your kong or change “How you won” below.'
  } else if (need) {
    help = need === 14 ? 'Add your tiles or try a half flush.' : `Add ${need} more tile${need === 1 ? '' : 's'}.`
  } else if (!result) {
    const pairs = !state.sevenPairs && scoreHand({ ...state, sevenPairs: true })
    help = pairs
      ? 'You have seven pairs. If your table allows them, check “Allow seven different pairs” below.'
      : 'These tiles don’t make a winning hand. Check the tiles and any sets you called.'
  }
  const title = result ? result.total + ' faan' : need ? 'Your score' : 'Check your hand'
  if (result && state.minimum) {
    if (result.legal) {
      help = `This hand meets the ${state.minimum}-faan minimum.`
    } else {
      help = `You need ${state.minimum - result.qualifying} more faan to win.`
      if (result.qualifying < result.total)
        help += ' Flower and season bonuses don’t count toward the minimum at this table.'
    }
  }
  $('score').innerHTML = `<h2>${title}</h2>
    ${help ? `<p class="${!need && !result?.legal ? 'error' : ''}">${help}</p>` : ''}
    ${result ? `<div class="mini">${grouped(result.groups)}</div>${scoreLines(result)}` : ''}
    <a class="back" href="#hand">Back to tiles ↑</a>`
  $('summary').textContent = result
    ? title + (result.legal ? ' · See how it adds up ↓' : ' · Below minimum ↓')
    : need
      ? 'Change table rules ↓'
      : 'Check your hand ↓'
}

function render() {
  const total = used()
  const taken = allTiles(hand)
  $('used').textContent = total + '/14'
  $('example').hidden = !!taken.length
  $('clear').hidden = $('undo').hidden = !taken.length && !hand.flowers.length && !history.length
  $('undo').disabled = !history.length
  $('hand').innerHTML =
    hand.tiles
      .map((n, i) => `<button aria-label="Remove ${nameOf(n)}" data-remove="${i}">${face(n)}</button>`)
      .join('') + '<span class="slot"></span>'.repeat(14 - total)
  $('melds').innerHTML = hand.melds
    .map(
      ({ tiles, concealed }, i) =>
        `<button aria-label="Remove ${concealed ? 'concealed' : 'open'} set of ${names(tiles)}" data-set="${i}">
      <span class="set">${faces(tiles)}</span>${concealed ? 'Concealed' : 'Open'}</button>`,
    )
    .join('')
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', mode === button.dataset.mode)
    button.disabled = button.dataset.mode !== 'tile' && total > 11
  }
  $('mode-help').textContent =
    total === 14 ? 'Check your seat wind, round wind and how you won under Table rules.' : modes[mode]
  for (const button of $('picker').querySelectorAll('button')) {
    const n = Number(button.dataset.pick)
    const tiles = options(n)
    const unavailable =
      !tiles.length ||
      total + (mode === 'tile' ? 1 : 3) > 14 ||
      tiles.some((t) => count(taken, t) + count(tiles, t) > 4)
    button.disabled = unavailable
    button.setAttribute('aria-label', 'Add ' + (tiles.length ? names(tiles) : nameOf(n)))
  }
  for (const button of $('flowers').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', hand.flowers.includes(Number(button.dataset.bonus)))
  }
  fields.last.disabled = fields.win.value === 'rob'
  if (fields.last.disabled) fields.last.checked = false
  score()
}

$('picker').innerHTML = [...suits, 'Honors']
  .map(
    (name, i) => `
  <div class="picker-row"><h3>${name}</h3><div class="pick-grid">
    ${range(i === 3 ? 7 : 9, 9 * i)
      .map((n) => `<button data-pick="${n}">${face(n)}</button>`)
      .join('')}
  </div></div>`,
  )
  .join('')
$('flowers').innerHTML = range(8, 34)
  .map(
    (n) =>
      `<button data-bonus="${n}" aria-label="${nameOf(n)}">${face(n)}<span>${nameOf(n).replace(' ', '<br>')}</span></button>`,
  )
  .join('')

for (const button of document.querySelectorAll('[data-mode]')) {
  button.onclick = () => {
    mode = button.dataset.mode
    render()
  }
}
$('picker').onclick = (event) => {
  const button = event.target.closest('[data-pick]')
  if (!button || button.disabled) return
  remember()
  const tiles = options(Number(button.dataset.pick))
  if (mode === 'tile') hand.tiles = sorted([...hand.tiles, ...tiles])
  else hand.melds.push({ tiles, concealed: mode === 'concealed' })
  mode = 'tile'
  render()
}
$('hand').onclick = (event) => {
  const button = event.target.closest('[data-remove]')
  if (!button) return
  remember()
  hand.tiles.splice(Number(button.dataset.remove), 1)
  render()
}
$('melds').onclick = (event) => {
  const button = event.target.closest('[data-set]')
  if (!button) return
  remember()
  hand.melds.splice(Number(button.dataset.set), 1)
  render()
}
$('flowers').onclick = (event) => {
  const button = event.target.closest('[data-bonus]')
  if (!button) return
  remember()
  const n = Number(button.dataset.bonus)
  hand.flowers = hand.flowers.includes(n) ? hand.flowers.filter((f) => f !== n) : [...hand.flowers, n]
  render()
}
$('rules').onchange = render
$('clear').onclick = () => {
  remember()
  load(empty())
}
$('example').onclick = () => {
  remember()
  load(example('half'))
}
$('undo').onclick = () => {
  if (history.length) load(history.pop())
}
const selected = new URLSearchParams(location.search).get('example')
load(Object.hasOwn(patterns, selected) ? example(selected) : empty())
