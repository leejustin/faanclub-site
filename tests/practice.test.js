import test from 'node:test'
import assert from 'node:assert/strict'
import { puzzle, winningDraws } from '../js/drills.js'
import { nameOf, pung, pair, chow } from '../js/patterns.js'
import { scoreHand, count, allTiles } from '../js/score.js'
import { deal, play, calls, resolve, reply, botCall, botTurn, distance, ownWin, kongs } from '../js/solo.js'

function sequence(seed) {
  return () => {
    seed = (16807 * seed) % 2147483647
    return seed / 2147483647
  }
}

test('each drill has just one correct discard and lists every winning draw', () => {
  const random = sequence(721)
  const seen = new Set()
  for (let i = 0; i < 300; i++) {
    const { hand, answer, waits } = puzzle(random)
    assert.equal(hand.length, 14)
    seen.add(hand.join(','))
    for (const tile of new Set(hand)) {
      const keep = [...hand]
      keep.splice(keep.indexOf(tile), 1)
      const valid = []
      for (let n = 0; n < 34; n++) {
        if (count(hand, n) < 4 && scoreHand({ tiles: [...keep, n] })) valid.push(n)
      }
      assert.deepEqual(valid, tile === answer ? waits : [], nameOf(tile))
    }
    assert.ok(waits.length)
  }
  assert.ok(seen.size > 290)
})

test('visible copies cannot be counted as live waits', () => {
  const tiles = [chow(1), chow(10), chow(20), pung(27), 31].flat()
  assert.equal(distance(tiles), 0)
  assert.deepEqual(winningDraws(tiles), [31])
  assert.deepEqual(winningDraws(tiles, [...tiles, 31, 31, 31]), [])
})

test('wins outrank pungs, which outrank chows, with ties in turn order', () => {
  const table = () => {
    const g = deal(sequence(3))
    g.players[0].tiles = [3]
    g.players[1].tiles = [1, 2]
    g.players[2].tiles = [3, 3]
    g.players[3].tiles = [1, 2, ...chow(10), ...chow(18), ...pung(32), ...pair(9)]
    play(g, { kind: 'discard', tile: 3 })
    return g
  }
  const g = table()
  assert.equal(calls(g, 1)[0].kind, 'chow')
  assert.equal(calls(g, 2)[0].kind, 'pung')
  assert.equal(calls(g, 3).length, 1)
  resolve(g, [null, 0, 0, 0])
  assert.equal(g.result.seat, 3)
  assert.equal(g.result.from, 0)
  const second = table()
  resolve(second, [null, 0, 0, null])
  assert.equal(second.turn, 2)
  assert.equal(second.players[2].melds[0].tiles.length, 3)
  assert.equal(ownWin(second), undefined)
  const tie = table()
  tie.players[1].tiles = [...tie.players[3].tiles]
  resolve(tie, [null, 0, 0, 0])
  assert.equal(tie.result.seat, 1)
})

test('an added kong can be robbed before the replacement tile is drawn', () => {
  const g = deal(sequence(28))
  const me = g.players[0]
  me.tiles = [1]
  me.melds = [{ tiles: pung(1), concealed: false }]
  g.players[3].tiles = [0, 2, ...chow(10), ...chow(18), ...pung(32), ...pair(9)]
  const length = g.wall.length
  assert.deepEqual(kongs(g), [1])
  play(g, { kind: 'kong', tile: 1 })
  assert.equal(g.offer.rob, true)
  const noClaim = structuredClone(g)
  resolve(g, [null, null, null, 0])
  assert.ok(g.result.score.lines.some((l) => l.key === 'rob'))
  assert.equal(g.wall.length, length)
  assert.equal(me.melds[0].tiles.length, 3)
  resolve(noClaim, [])
  assert.equal(noClaim.draw.win, 'replacement')
  assert.equal(noClaim.players[0].melds[0].tiles.length, 4)
})

test('last-tile award stops after the immediate discard', () => {
  const g = deal(sequence(90))
  g.wall = [4]
  play(g, { kind: 'discard', tile: g.players[0].tiles[0] })
  resolve(g, [])
  play(g, { kind: 'discard', tile: 4 })
  assert.ok(g.offer.last)
  g.players[2].tiles = [4, 4, 7]
  resolve(g, [null, null, 0])
  play(g, { kind: 'discard', tile: 7 })
  assert.ok(!g.offer.last)
  resolve(g, [])
  assert.equal(g.phase, 'over')
  assert.equal(g.result, null)
})

test('full games preserve all 144 tiles, terminate and score the winner', () => {
  const random = sequence(9203832)
  for (let n = 0; n < 100; n++) {
    const g = deal(random)
    let turns = 0
    while (g.phase !== 'over') {
      assert.ok(++turns < 400)
      if (g.phase === 'turn') play(g, botTurn(g, random))
      else reply(g, botCall(g, 0))
      const faces = g.players.flatMap((p) => [...allTiles(p), ...p.discards, ...p.flowers]).concat(g.wall)
      assert.equal(faces.length, 144)
      const counts = Array(42).fill(0)
      for (const tile of faces) counts[tile]++
      assert.ok(counts.every((copies, i) => copies === (i < 34 ? 4 : 1)))
    }
    if (g.result) {
      assert.ok(g.result.score.legal)
      assert.ok(scoreHand(g.players[g.result.seat]))
    } else assert.equal(g.wall.length, 0)
  }
})
