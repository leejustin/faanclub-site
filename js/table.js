import { nameOf, winds } from './patterns.js'
import { face, faces, names, grouped, scoreLines } from './tiles.js'
import { seats, deal, botTurn, calls, reply, play, kongs, ownWin, discardOptions, visible } from './solo.js'
import { winningDraws } from './drills.js'

const $ = (id) => document.getElementById(id)
let game, timer, selected, tip
const myTurn = () => game.phase === 'turn' && game.turn === 0
const moveName = { win: 'Mahjong', kong: 'Kong', pung: 'Pung', chow: 'Chow' }

// A single pending timer drives the bots. Opening either dialog pauses play.
function advance() {
  clearTimeout(timer)
  if ($('restart').open || $('instructions').open) return
  selected = undefined
  tip = ''
  view()
  if (game.phase === 'call' && !calls(game, 0).length) {
    timer = setTimeout(() => {
      reply(game)
      advance()
    }, 350)
  } else if (game.phase === 'turn' && game.turn !== 0) {
    timer = setTimeout(() => {
      play(game, botTurn(game))
      advance()
    }, 410)
  }
}

function start() {
  game = deal()
  advance()
}

function publicSets(p) {
  const melds = p.melds
    .map(
      (m) =>
        `<span class="set" title="${m.concealed ? 'Concealed kong' : 'Open set'}">${faces(m.tiles, false)}</span>`,
    )
    .join('')
  const bonus = p.flowers.length
    ? `<span class="set bonus" title="Flowers and seasons">${faces(p.flowers, false)}</span>`
    : ''
  return melds + bonus
}

function discards(index) {
  const p = game.players[index]
  return p.discards
    .map((n, i) => {
      const latest = game.offer && !game.offer.rob && game.turn === index && i === p.discards.length - 1
      return `<span class="${latest ? 'latest' : ''}">${face(n)}</span>`
    })
    .join('')
}

function view() {
  const me = game.players[0]
  $('left').textContent = game.wall.length
  $('opponents').innerHTML = [3, 2, 1]
    .map((i) => {
      const p = game.players[i]
      return `<section class="opponent ${game.turn === i ? 'active-seat' : ''}">
      <h3><span>${winds[i][0]}</span> ${p.name}</h3>
      <div class="backs" role="img" aria-label="${p.tiles.length} concealed tiles">${'<i></i>'.repeat(p.tiles.length)}</div>
      <div class="open-sets">${publicSets(p)}</div>
      <div class="river" role="group" aria-label="${p.name} discards">${discards(i)}</div>
    </section>`
    })
    .join('')
  $('outcome').hidden = game.phase !== 'over'
  $('move').hidden = $('me').hidden = game.phase === 'over'
  if (game.phase === 'over') return result()
  $('mine').innerHTML = publicSets(me)
  $('river').innerHTML = discards(0)
  const tiles = [...me.tiles]
  const drew = myTurn() && game.draw
  if (drew) tiles.push(...tiles.splice(tiles.indexOf(game.draw.tile), 1))
  $('rack').innerHTML = tiles
    .map(
      (n, i) => `
    <button data-tile="${n}" aria-label="${nameOf(n)}${drew && i === tiles.length - 1 ? ', just drawn' : ''}"
      aria-pressed="false" ${myTurn() ? '' : 'disabled'} class="${drew && i === tiles.length - 1 ? 'drawn' : ''}">${face(n)}</button>
  `,
    )
    .join('')
  controls()
}

function message(title, detail, tile) {
  $('notice').innerHTML = `${tile === undefined ? '' : face(tile)}
    <div><strong>${title}</strong><span>${detail}</span></div>`
}

function controls() {
  const buttons = $('controls')
  const { turn, offer, lastMove } = game
  buttons.innerHTML = ''
  if (game.phase === 'call') {
    const options = calls(game, 0)
    if (!options.length) return message(lastMove, 'Checking for calls…', offer.tile)
    message(lastMove, 'Take this tile or pass.', offer.tile)
    buttons.innerHTML =
      options
        .map(
          ({ kind, tiles }, i) => `
      <button class="btn" data-call="${i}" aria-label="${moveName[kind]}${tiles ? ' ' + names(tiles) : ''}">
        ${moveName[kind]}${tiles ? `<span class="set">${faces(tiles, false)}</span>` : ''}
      </button>`,
        )
        .join('') + '<button class="btn pass" id="pass">Pass</button>'
    return
  }
  if (!myTurn()) {
    const waits = winningDraws(game.players[0].tiles, visible(game, 0))
    return message(
      seats[turn] + ' is playing…',
      waits.length ? 'You’re waiting on ' + waits.map(nameOf).join(' or ') + '.' : lastMove,
    )
  }
  const win = ownWin(game)
  if (win) {
    message('You can win!', 'This hand scores ' + win.total + ' faan.', game.draw.tile)
    buttons.innerHTML = '<button class="btn" id="win">Mahjong</button>'
  } else {
    let title = lastMove ? 'Your turn' : 'You go first'
    let detail =
      (game.draw && lastMove ? 'You drew ' + nameOf(game.draw.tile) + '. ' : '') + 'Pick a tile to discard.'
    if (selected) {
      title = 'Discard ' + nameOf(selected.tile) + '?'
      detail = tip || 'Tap it again to discard, or pick another tile.'
    }
    message(title, detail)
    buttons.innerHTML = '<button class="btn pass" id="hint">Hint</button>'
  }
  buttons.innerHTML += kongs(game)
    .map((n) => `<button class="btn" data-kong="${n}">Kong · ${nameOf(n)}</button>`)
    .join('')
  if (!win || selected)
    buttons.innerHTML += `<button class="btn" id="discard" ${!selected ? 'disabled' : ''}>Discard</button>`
}

function choose(button, reason = '') {
  selected = { button, tile: Number(button.dataset.tile) }
  tip = reason
  for (const key of $('rack').children) key.setAttribute('aria-pressed', key === button)
  controls()
}

function hint() {
  const best = discardOptions(game)[0]
  let reason
  if (best.waits.length) {
    reason = 'That leaves you waiting on ' + best.waits.map(nameOf).join(' or ') + '.'
  } else if (best.isolated) {
    reason =
      best.tile >= 27
        ? 'A lone honor can’t start a run. Keep your connected tiles.'
        : 'It has no match or nearby number in its suit. Keep your connected tiles.'
  } else {
    reason =
      'This keeps your hand close to four sets and a pair. You’re ' +
      Math.max(1, best.steps + 1) +
      (best.steps > 0 ? ' tile changes' : ' tile change') +
      ' from a complete shape.'
  }
  choose($('rack').querySelector(`[data-tile="${best.tile}"]`), reason)
}

function result() {
  const win = game.result
  let title = 'The wall is empty',
    detail = 'This hand ends in a draw.',
    body = ''
  if (win) {
    title = (win.seat ? seats[win.seat] + ' wins' : 'You win') + ' · ' + win.score.total + ' faan'
    detail =
      win.from === null
        ? 'Self-draw on ' + nameOf(win.tile) + '.'
        : nameOf(win.tile) + ' from ' + (win.from ? seats[win.from] : 'you') + '.'
    body = `<div class="mini">${grouped(win.score.groups)}</div>${scoreLines(win.score)}`
  }
  $('outcome').innerHTML = `<div class="panel"><h2 tabindex="-1">${title}</h2>
    <p>${detail}</p>${body}<button class="btn" id="again">Play another hand</button></div>`
  $('again').onclick = start
  $('outcome').querySelector('h2').focus({ preventScroll: true })
  $('outcome').scrollIntoView({ block: 'nearest' })
}

$('rack').onclick = (event) => {
  const button = event.target.closest('[data-tile]')
  if (!button || !myTurn()) return
  if (button !== selected?.button) return choose(button)
  play(game, { kind: 'discard', tile: selected.tile })
  advance()
}
$('controls').onclick = (event) => {
  const button = event.target.closest('button')
  if (!button || button.disabled) return
  if (button.id === 'hint') return hint()
  if (button.id === 'pass') reply(game)
  else if (button.hasAttribute('data-call')) reply(game, Number(button.dataset.call))
  else if (button.hasAttribute('data-kong')) play(game, { kind: 'kong', tile: Number(button.dataset.kong) })
  else if (button.id === 'win') play(game, { kind: 'win' })
  else if (button.id === 'discard') play(game, { kind: 'discard', tile: selected.tile })
  advance()
}
function pause(dialog) {
  clearTimeout(timer)
  dialog.showModal()
}
$('help').onclick = () => pause($('instructions'))
$('new').onclick = () => (game.phase === 'over' ? start() : pause($('restart')))
$('understood').onclick = () => $('instructions').close()
$('cancel').onclick = () => $('restart').close()
$('deal').onclick = () => {
  game = deal()
  $('restart').close()
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', advance)
}
start()
