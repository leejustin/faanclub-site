import { chow, pung, kong, orphans, nameOf } from './patterns.js'
import { count, scoreHand, sorted } from './score.js'
import { winningDraws } from './drills.js'

// One East-round hand, with the visitor in East. Each tile is in exactly
// one of the wall, a rack, a declared set, a flower row or a discard pile.
export const seats = ['You', 'Fong', 'Uncle Chan', 'Lin']

export function deal(random = Math.random) {
  const wall = Array.from({ length: 144 }, (_, i) => (i < 136 ? Math.floor(i / 4) : 34 + i - 136))
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[wall[j], wall[i]] = [wall[i], wall[j]]
  }
  const players = seats.map((name, seat) => ({
    name,
    seat,
    tiles: [],
    melds: [],
    flowers: [],
    discards: [],
  }))
  const game = {
    players,
    wall,
    turn: 0,
    phase: 'turn',
    draw: null,
    offer: null,
    lastMove: '',
    result: null,
  }
  for (let i = 0; i < 52; i++) draw(game, i % 4)
  draw(game, 0)
  return game
}

function draw(game, seat, replacement = false) {
  const player = game.players[seat]
  game.turn = seat
  game.offer = null
  game.draw = null
  let fromEnd = replacement
  while (game.wall.length) {
    const tile = fromEnd ? game.wall.pop() : game.wall.shift()
    if (tile >= 34) {
      player.flowers.push(tile)
      fromEnd = true
    } else {
      player.tiles = sorted([...player.tiles, tile])
      game.phase = 'turn'
      game.draw = { tile, win: replacement ? 'replacement' : 'draw' }
      return
    }
  }
  game.phase = 'over'
}

export function ownWin(game) {
  if (game.phase !== 'turn' || !game.draw) return
  return scoreHand({ ...game.players[game.turn], win: game.draw.win, last: !game.wall.length })
}

export function kongs(game) {
  if (!game.wall.length || game.phase !== 'turn') return []
  const { tiles, melds } = game.players[game.turn]
  return [...new Set(tiles)].filter(
    (n) =>
      count(tiles, n) === 4 || melds.some((m) => m.tiles.length === 3 && m.tiles.every((t) => t === n)),
  )
}

function remove(tiles, n) {
  const index = tiles.indexOf(n)
  if (index === -1) throw new Error('Tile is not in this hand')
  tiles.splice(index, 1)
}

function declare(player, tiles, concealed, claimed) {
  const required = [...tiles]
  if (claimed !== undefined) remove(required, claimed)
  for (const n of required) remove(player.tiles, n)
  player.melds.push({ tiles, concealed })
}

export function play(game, action) {
  if (game.phase !== 'turn') throw new Error('Wait for a turn')
  const player = game.players[game.turn]
  const n = action.tile
  if (action.kind === 'win') {
    const score = ownWin(game)
    if (!score) throw new Error('Incomplete hand')
    game.phase = 'over'
    game.result = { seat: game.turn, score, tile: game.draw.tile, from: null }
    return
  }
  if (action.kind === 'kong') {
    if (!kongs(game).includes(n)) throw new Error('Cannot declare this kong')
    if (count(player.tiles, n) === 4) {
      declare(player, kong(n), true)
      game.lastMove = player.name + ' declared a concealed kong.'
      draw(game, game.turn, true)
      return
    }
    game.offer = { tile: n, rob: true }
    game.lastMove = player.name + ' offered ' + nameOf(n) + ' for a kong.'
  } else if (action.kind === 'discard') {
    remove(player.tiles, n)
    player.discards.push(n)
    game.offer = { tile: n, rob: false, last: !!game.draw && !game.wall.length }
    game.lastMove = player.name + ' discarded ' + nameOf(n) + '.'
  } else throw new Error('Unknown move')
  game.draw = null
  game.phase = 'call'
}

export function calls(game, seat) {
  if (game.phase !== 'call' || game.turn === seat) return []
  const { tile, rob } = game.offer
  const p = game.players[seat]
  const choices = []
  const score = scoreHand({
    ...p,
    tiles: [...p.tiles, tile],
    win: rob ? 'rob' : 'discard',
    last: game.offer.last,
  })
  if (score) choices.push({ seat, kind: 'win', score })
  if (rob) return choices
  if (count(p.tiles, tile) === 3 && game.wall.length)
    choices.push({ seat, kind: 'kong', tiles: kong(tile) })
  if (count(p.tiles, tile) >= 2) choices.push({ seat, kind: 'pung', tiles: pung(tile) })
  if (seat === (game.turn + 1) % 4 && tile < 27) {
    for (let start = tile - 2; start <= tile; start++) {
      const run = chow(start)
      if (
        Math.floor(start / 9) === Math.floor(tile / 9) &&
        start % 9 <= 6 &&
        run.every((n) => n === tile || p.tiles.includes(n))
      )
        choices.push({ seat, kind: 'chow', tiles: run })
    }
  }
  return choices
}

// Callers submit the index of their own legal choice. Inspect seats in
// turn order so an equally strong call from a nearer seat wins.
export function resolve(game, indices) {
  if (game.phase !== 'call') throw new Error('No tile to claim')
  const from = game.turn
  const { tile, rob } = game.offer
  const priority = { win: 3, pung: 2, kong: 2, chow: 1 }
  let best
  for (let distance = 1; distance < 4; distance++) {
    const seat = (from + distance) % 4
    if (indices[seat] == null) continue
    const choice = calls(game, seat)[indices[seat]]
    if (choice && (!best || priority[choice.kind] > priority[best.kind])) best = choice
  }
  const source = game.players[from]
  if (rob) remove(source.tiles, tile)
  if (!best) {
    if (rob) {
      source.melds.find((m) => m.tiles.every((t) => t === tile)).tiles.push(tile)
      game.lastMove = source.name + ' completed a kong.'
      draw(game, from, true)
    } else draw(game, (from + 1) % 4)
    return
  }
  if (!rob) source.discards.pop()
  const player = game.players[best.seat]
  game.turn = best.seat
  game.offer = null
  if (best.kind === 'win') {
    player.tiles = sorted([...player.tiles, tile])
    game.phase = 'over'
    game.result = { seat: best.seat, score: best.score, tile, from }
  } else {
    declare(player, best.tiles, false, tile)
    game.phase = 'turn'
    game.lastMove = player.name + ' called ' + best.kind + ' on ' + nameOf(tile) + '.'
    if (best.kind === 'kong') draw(game, best.seat, true)
  }
}

// Minimum number of tile changes needed to reach a one-tile wait. Split
// the rack into sets, an optional pair and partial sets, ignoring extras.
export function distance(tiles, exposed = 0) {
  let best = 8
  const stock = Array(34).fill(0)
  for (const n of tiles) stock[n]++
  if (!exposed) {
    best = Math.min(
      best,
      13 - orphans.filter((n) => stock[n]).length - Number(orphans.some((n) => stock[n] > 1)),
    )
  }
  function visit(i, sets, fragments, eyes) {
    while (i < 34 && !stock[i]) i++
    if (i === 34 || sets === 4) {
      const extraPair = sets === 4 && !eyes && stock.some((q) => q > 1)
      best = Math.min(best, 8 - 2 * sets - Math.min(fragments, 4 - sets) - Number(eyes || extraPair))
      return
    }
    stock[i]--
    if (stock[i] >= 2) {
      stock[i] -= 2
      visit(i, sets + 1, fragments, eyes)
      stock[i] += 2
    }
    if (i < 27 && i % 9 < 7 && stock[i + 1] && stock[i + 2]) {
      stock[i + 1]--
      stock[i + 2]--
      visit(i, sets + 1, fragments, eyes)
      stock[i + 1]++
      stock[i + 2]++
    }
    if (stock[i] && !eyes) {
      stock[i]--
      visit(i, sets, fragments, true)
      stock[i]++
    }
    if (fragments + sets < 4) {
      for (let j = i; j <= i + 2; j++) {
        if (!stock[j] || (j !== i && (i >= 27 || Math.floor(j / 9) !== Math.floor(i / 9)))) continue
        stock[j]--
        visit(i, sets, fragments + 1, eyes)
        stock[j]++
      }
    }
    visit(i + 1, sets, fragments, eyes)
    stock[i]++
  }
  visit(0, exposed, 0, false)
  return best
}

export function visible(game, seat) {
  return [
    ...game.players[seat].tiles,
    ...game.players.flatMap((p) => [...p.discards, ...p.melds.flatMap((m) => m.tiles)]),
  ]
}

export function discardOptions(game) {
  const player = game.players[game.turn]
  const seen = visible(game, game.turn)
  return [...new Set(player.tiles)]
    .map((tile) => {
      const left = [...player.tiles]
      remove(left, tile)
      const steps = distance(left, player.melds.length)
      const waits = steps === 0 ? winningDraws(left, seen) : []
      const outs = waits.reduce((sum, w) => sum + 4 - count(seen, w), 0)
      const nearby = left.filter(
        (n) => tile < 27 && Math.floor(n / 9) === Math.floor(tile / 9) && Math.abs(n - tile) <= 2,
      )
      const matches = count(left, tile)
      const value = tile >= 31 || tile === 27 || tile === 27 + game.turn
      const keep =
        6 * matches +
        2 * nearby.length +
        Number(value) +
        (tile < 27 ? Math.min(tile % 9, 8 - (tile % 9)) / 4 : 0) -
        count(seen, tile)
      return { tile, steps, waits, outs, keep, isolated: !nearby.length && !matches }
    })
    .sort((a, b) => a.steps - b.steps || b.outs - a.outs || a.keep - b.keep)
}

export function botTurn(game, random = Math.random) {
  if (ownWin(game)) return { kind: 'win' }
  const [tile] = kongs(game)
  if (tile !== undefined) return { kind: 'kong', tile }
  const ranked = discardOptions(game)
  // Give a learner some breathing room while the bots are building.
  const i = ranked[0].steps > 0 && random() < 0.26 ? Math.floor(random() * Math.min(5, ranked.length)) : 0
  return { kind: 'discard', tile: ranked[i].tile }
}

export function botCall(game, seat) {
  const options = calls(game, seat)
  const player = game.players[seat]
  if (!options.length) return
  const before = distance(player.tiles, player.melds.length)
  let best = before,
    index
  for (const [i, move] of options.entries()) {
    if (move.kind === 'win') return i
    const rest = [...player.tiles, game.offer.tile]
    for (const n of move.tiles) remove(rest, n)
    const after = distance(rest, player.melds.length + 1)
    if (after < best || (move.kind === 'kong' && after === best)) {
      best = after
      index = i
    }
  }
  return index
}

export function reply(game, human) {
  resolve(game, [human, ...[1, 2, 3].map((i) => botCall(game, i))])
}
