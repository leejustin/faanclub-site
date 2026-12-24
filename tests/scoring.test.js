import test from 'node:test'
import assert from 'node:assert/strict'
import { patterns, example, chow, pair, pung, kong, limit } from '../js/patterns.js'
import { scoreHand } from '../js/score.js'

test('every chart link opens a valid example that actually earns the indicated pattern', () => {
  for (const [key, pattern] of Object.entries(patterns)) {
    const score = scoreHand(example(key))
    assert.ok(score?.legal, key)
    assert.ok(
      score.lines.some((line) => line.key === key && line.value === pattern.value),
      key,
    )
    if (pattern.category === limit) {
      assert.equal(score.total, 10)
      assert.equal(score.lines.length, 1)
    }
  }
})

test('the minimum distinguishes drawn bonuses from finishing without flowers', () => {
  const base = { ...example('dragon'), win: 'draw', minimum: 3 }
  const bare = scoreHand({ ...base, flowers: [] })
  assert.equal(bare.total, 3)
  assert.equal(bare.qualifying, 3)
  assert.equal(bare.legal, true)
  const flowers = [34, 35, 36, 37, 38, 39, 40, 41]
  const garden = scoreHand({ ...base, flowers })
  assert.equal(garden.total, 8)
  assert.equal(garden.qualifying, 2)
  assert.equal(garden.legal, false)
  assert.equal(scoreHand({ ...base, flowers, countFlowers: true }).legal, true)
  assert.equal(scoreHand({ ...example('chicken'), minimum: 3 }).legal, false)
  assert.equal(scoreHand(example('chicken')).total, 0)
})

test('seat and round wind stack, while a value pair disqualifies all chows', () => {
  const seat = scoreHand({ ...example('round'), seat: 0 })
  assert.deepEqual(
    seat.lines.map((l) => l.key),
    ['seat', 'round'],
  )
  const chows = example('chows')
  for (const [face, expected] of [
    [27, 0],
    [28, 1],
    [31, 0],
  ]) {
    const hand = { ...chows, tiles: [...chows.tiles.slice(0, 12), ...pair(face)] }
    assert.equal(scoreHand(hand).total, expected)
  }
})

test('ordinary patterns stack up to the cap and a limit hand replaces them', () => {
  const tiles = [...pung(31), ...pung(32), ...pung(0), ...pung(5), ...pair(33)]
  const score = scoreHand({ tiles })
  assert.equal(score.sum, 13)
  assert.equal(score.total, 10)
  assert.equal(scoreHand({ tiles, win: 'draw' }).lines[0].key, 'concealed')
  const open = { tiles: tiles.slice(3), melds: [{ tiles: pung(31) }], win: 'draw' }
  assert.equal(scoreHand(open).lines[0].key, 'pungs')
  const hidden = { ...open, melds: [{ tiles: kong(31), concealed: true }] }
  assert.equal(scoreHand(hidden).lines[0].key, 'concealed')
})

test('seven pairs is optional, uses distinct pairs and chooses the best legal shape', () => {
  const hand = example('pairs')
  assert.equal(scoreHand({ ...hand, sevenPairs: false }), undefined)
  assert.equal(scoreHand({ ...hand, tiles: [...hand.tiles.slice(0, 12), 0, 0] }), undefined)
  const both = { tiles: [0, 1, 2, 9, 10, 11, 27].flatMap(pair), sevenPairs: true }
  assert.equal(scoreHand(both).total, 5)
  assert.equal(scoreHand({ ...both, sevenPairs: false }).total, 1)
})

test('replacement is a self-draw, and invalid or incomplete hands do not score', () => {
  assert.equal(scoreHand(example('replacement')).total, 2)
  const base = example('dragon')
  for (const h of [
    { tiles: base.tiles.slice(1) },
    { tiles: base.tiles.concat(4) },
    { tiles: [...kong(0), ...pung(0), ...chow(9), ...pair(2), ...pair(3)] },
    { ...base, win: 'replacement' },
    { ...base, flowers: [34, 34] },
    { ...base, flowers: [9] },
    { tiles: base.tiles.slice(3), melds: [{ tiles: [8, 9, 10] }] },
    { tiles: base.tiles.slice(3), melds: [{ tiles: [31, 31, 32] }] },
    { tiles: base.tiles.slice(3), melds: [{ tiles: chow(7), concealed: true }] },
  ])
    assert.equal(scoreHand(h), undefined)
})
