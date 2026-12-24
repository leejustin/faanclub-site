import { chow, pair, pung, nameOf } from './patterns.js'
import { complete, count, sorted } from './score.js'

export function winningDraws(tiles, visible = tiles) {
  const waits = []
  for (let n = 0; n < 34; n++) {
    if (count(visible, n) < 4 && complete([...tiles, n])) waits.push(n)
  }
  return waits
}

function isolated(n, hand) {
  return (
    count(hand, n) === 1 &&
    (n >= 27 ||
      !hand.some((x) => x !== n && Math.floor(x / 9) === Math.floor(n / 9) && Math.abs(n - x) <= 2))
  )
}

// Build a candidate from three sets, a pair, a partial run and a stray.
// Reject it if *any* other discard also leaves a live, one-tile wait.
export function puzzle(random = Math.random) {
  const pick = (max) => Math.floor(random() * max)
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = () => 9 * pick(3) + pick(7)
    const set = () => (pick(3) ? chow(start()) : pung(pick(34)))
    const a = start()
    const kept = [set(), set(), set(), pair(pick(34)), [a, a + 1 + pick(2)]].flat()
    const hand = sorted([...kept, pick(34)])
    const [answer] = hand.filter((n) => isolated(n, hand))
    if (answer === undefined || hand.some((n, i) => n === hand[i + 3])) continue
    const waits = winningDraws(kept, hand)
    if (!waits.length) continue
    // A lone honor can only improve with a copy. Checking all alternatives
    // also catches overlapping runs and a possible change of pair.
    const tie = [...new Set(kept)].some((n) => {
      const rest = [...hand]
      rest.splice(rest.indexOf(n), 1)
      return winningDraws(rest, hand).length > 0
    })
    if (!tie) return { hand, answer, waits }
  }
  return { hand: [0, 1, 2, 5, 6, 11, 11, 11, 15, 15, 20, 21, 22, 31], answer: 31, waits: [4, 7] }
}

export function explain({ answer, waits }) {
  const reason =
    answer >= 27 ? 'has no match and can’t form a run' : 'has no match or nearby tile in its suit'
  return `${nameOf(answer)} ${reason}. You can win on ${waits.map(nameOf).join(' or ')}.`
}
