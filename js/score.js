import { cap, patterns, chow, pung, pair, orphans, nameOf } from './patterns.js'

export const sorted = (tiles) => [...tiles].sort((a, b) => a - b)
export const count = (tiles, n) => tiles.filter((tile) => tile === n).length
export const allTiles = ({ tiles, melds = [] }) => [...tiles, ...melds.flatMap((group) => group.tiles)]
export const isChow = ([a, b, c]) => a < 27 && a % 9 < 7 && b === a + 1 && c === a + 2

// Branch at the smallest ungrouped tile. It can start a run, a triplet
// or the one pair. Trying all three matters for ambiguous flushes.
function* layouts(remaining, sets = [], eyes) {
  if (!remaining.length) {
    if (eyes !== undefined) yield { sets, eyes }
    return
  }
  const [n, b, c] = remaining
  if (eyes === undefined && n === b) yield* layouts(remaining.slice(2), sets, n)
  if (n === c) yield* layouts(remaining.slice(3), [...sets, pung(n)], eyes)
  if (n < 27 && n % 9 < 7 && remaining.includes(n + 1) && remaining.includes(n + 2)) {
    const rest = remaining.slice(1)
    rest.splice(rest.indexOf(n + 1), 1)
    rest.splice(rest.indexOf(n + 2), 1)
    yield* layouts(rest, [...sets, chow(n)], eyes)
  }
}

export function isOrphans(tiles) {
  return tiles.length === 14 && tiles.every((n) => orphans.includes(n)) && new Set(tiles).size === 13
}

// Fast shape check for the zero-faan solo table and the speed drill.
export function complete(tiles) {
  return tiles.length % 3 === 2 && (isOrphans(tiles) || !layouts(sorted(tiles)).next().done)
}

function limitHand(sets, eyes, all, melds, drew) {
  const triples = sets.filter((g) => g[0] === g[1]).map((g) => g[0])
  const winds = triples.filter((n) => n >= 27 && n <= 30).length
  if (triples.filter((n) => n >= 31).length === 3) return 'bigDragons'
  if (winds === 4) return 'bigWinds'
  if (winds === 3 && eyes >= 27 && eyes <= 30) return 'littleWinds'
  if (all.every((n) => n >= 27)) return 'honors'
  if (all.every((n) => n < 27 && (n % 9 === 0 || n % 9 === 8))) return 'terminals'
  if (drew && triples.length === 4 && melds.every((m) => m.concealed)) return 'concealed'
  const first = all[0]
  if (
    !melds.length &&
    first < 27 &&
    first % 9 === 0 &&
    count(all, first) >= 3 &&
    count(all, first + 8) >= 3 &&
    [1, 2, 3, 4, 5, 6, 7].every((i) => all.includes(first + i))
  )
    return 'gates'
}

export function scoreHand(hand) {
  const {
    tiles,
    melds = [],
    seat = 0,
    round = 0,
    flowers = [],
    win = 'discard',
    last = false,
    sevenPairs = false,
    countFlowers = false,
    minimum = 0,
  } = hand
  const all = sorted(allTiles(hand))
  if (
    tiles.length + melds.length * 3 !== 14 ||
    melds.length > 4 ||
    all.some((n, i) => !Number.isInteger(n) || n < 0 || n > 33 || n === all[i + 4]) ||
    flowers.some((n) => !Number.isInteger(n) || n < 34 || n > 41) ||
    new Set(flowers).size !== flowers.length ||
    melds.some(
      (m) =>
        ![3, 4].includes(m.tiles.length) ||
        (m.concealed && m.tiles.length !== 4) ||
        !(m.tiles.every((n) => n === m.tiles[0]) || (m.tiles.length === 3 && isChow(m.tiles))),
    ) ||
    (win === 'replacement' && !melds.some((m) => m.tiles.length === 4))
  )
    return

  const drew = win === 'draw' || win === 'replacement'
  const build = (keys, groups) => {
    const lines = keys.map(([key, title]) => ({
      key,
      name: title || patterns[key].name,
      value: patterns[key].value,
      qualifies: countFlowers || !['ownFlower', 'ownSeason', 'flowers', 'seasons'].includes(key),
    }))
    const sum = lines.reduce((v, item) => v + item.value, 0)
    const qualifying = lines.reduce((v, item) => v + (item.qualifies ? item.value : 0), 0)
    return { lines, groups, sum, total: Math.min(cap, sum), qualifying, legal: qualifying >= minimum }
  }
  if (isOrphans(tiles)) return build([['orphans']], [all])

  const extra = []
  const suits = new Set(all.filter((n) => n < 27).map((n) => Math.floor(n / 9)))
  if (suits.size === 1) extra.push([all.at(-1) >= 27 ? 'half' : 'full'])
  if (!flowers.length) extra.push(['bare'])
  if (flowers.includes(34 + seat)) extra.push(['ownFlower'])
  if (flowers.includes(38 + seat)) extra.push(['ownSeason'])
  if (flowers.filter((n) => n < 38).length === 4) extra.push(['flowers'])
  if (flowers.filter((n) => n >= 38).length === 4) extra.push(['seasons'])
  if (drew) extra.push(['draw'])
  if (win === 'replacement') extra.push(['replacement'])
  if (last) extra.push(['last', drew ? 'Last live tile' : 'Last discard'])
  if (win === 'rob') extra.push(['rob'])

  const choices = []
  if (sevenPairs && !melds.length && new Set(all).size === 7 && all.every((n) => count(all, n) === 2)) {
    choices.push(build([['pairs'], ...extra], [...new Set(all)].map(pair)))
  }
  for (const { sets, eyes } of layouts(
    sorted(tiles),
    melds.map((m) => m.tiles),
  )) {
    const groups = [...sets, pair(eyes)]
    const special = limitHand(sets, eyes, all, melds, drew)
    if (special) {
      choices.push(build([[special]], groups))
      continue
    }
    const keys = []
    const triplets = sets.filter((g) => g[0] === g[1]).map((g) => g[0])
    if (triplets.length === 4) keys.push(['pungs'])
    if (!triplets.length && eyes < 31 && ![seat + 27, round + 27].includes(eyes)) keys.push(['chows'])
    for (const n of triplets) {
      if (n >= 31) keys.push(['dragon', nameOf(n)])
      if (n === seat + 27) keys.push(['seat'])
      if (n === round + 27) keys.push(['round'])
    }
    if (eyes >= 31 && triplets.filter((n) => n >= 31).length === 2) keys.push(['littleDragons'])
    keys.push(...extra)
    if (!keys.length) keys.push(['chicken'])
    choices.push(build(keys, groups))
  }
  return choices.sort(
    (a, b) => Number(b.legal) - Number(a.legal) || b.total - a.total || b.qualifying - a.qualifying,
  )[0]
}
