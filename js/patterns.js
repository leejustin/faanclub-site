// Tile faces in order: dots 0–8, bamboo 9–17, characters 18–26, ESWN,
// red, green and white dragons, then flowers 1–4 and seasons 1–4.
export const winds = ['East', 'South', 'West', 'North']
export const suits = ['Dots', 'Bamboo', 'Characters']
const honors = [...winds.map((wind) => wind + ' wind'), 'Red dragon', 'Green dragon', 'White dragon']
export function nameOf(face) {
  if (face < 27) {
    const rank = (face % 9) + 1
    const suit = suits[Math.floor(face / 9)]
    return rank + ' ' + (rank === 1 ? suit.replace(/s$/, '') : suit)
  }
  if (face < 34) return honors[face - 27]
  return (face < 38 ? 'Flower ' : 'Season ') + (((face - 34) % 4) + 1)
}

export const chow = (n) => [n, n + 1, n + 2]
export const pair = (n) => [n, n]
export const pung = (n) => [n, n, n]
export const kong = (n) => [n, n, n, n]
export const orphans = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33]

const mixed = [chow(0), chow(12), chow(24), pung(5), pair(19)]
const triplets = [pung(2), pung(12), pung(21), pung(31), pair(3)]
const basic = { flowers: [35] }
const shape = 'Hand patterns'
const sets = 'Dragons & winds'
const wins = 'How you won'
const garden = 'Flowers & seasons'
export const limit = 'Limit hands'
export const cap = 10

// Groups illustrate a complete example. A chart value describes just the named
// pattern, while the calculator also scores the other patterns in that example.
function pattern(category, name, chinese, value, description, groups = mixed, setup = basic) {
  return { category, name, chinese, value, description, groups, setup }
}
export const patterns = {
  chicken: pattern(
    shape,
    'Chicken hand',
    '雞糊',
    0,
    'A complete hand with no scoring features. It wins at a zero-faan table.',
  ),
  chows: pattern(
    shape,
    'All chows',
    '平糊',
    1,
    'Four runs of three. The pair must be a number or a wind other than your seat or round wind.',
    [chow(0), chow(4), chow(11), chow(21), pair(26)],
  ),
  pungs: pattern(
    shape,
    'All pungs',
    '對對糊',
    3,
    'Four sets of matching tiles and a pair. Kongs count as pungs.',
    triplets,
  ),
  half: pattern(
    shape,
    'Half flush',
    '混一色',
    3,
    'Use just one numbered suit along with winds or dragons.',
    [chow(0), chow(3), pung(8), pung(31), pair(6)],
    {},
  ),
  pairs: pattern(
    shape,
    'Seven pairs',
    '七對子',
    4,
    'Optional house rule. Make seven different pairs without calling. Four of a kind cannot form two pairs.',
    [0, 2, 6, 12, 18, 26, 32].map(pair),
    { ...basic, sevenPairs: true },
  ),
  full: pattern(shape, 'Full flush', '清一色', 6, 'Every tile belongs to the same numbered suit.', [
    chow(9),
    chow(12),
    chow(15),
    pung(13),
    pair(16),
  ]),
  dragon: pattern(
    sets,
    'Dragon set',
    '三元牌',
    1,
    'Add one for each pung or kong of red, green or white dragons.',
    [chow(0), chow(9), pung(22), pung(31), pair(13)],
  ),
  seat: pattern(
    sets,
    'Seat wind',
    '門風',
    1,
    'A pung or kong of your seat wind. If it also matches the round wind, count both.',
    [chow(1), chow(11), chow(23), pung(28), pair(22)],
    { seat: 1, flowers: [34] },
  ),
  round: pattern(
    sets,
    'Round wind',
    '圈風',
    1,
    'A pung or kong of the current round wind.',
    [chow(0), chow(3), pung(11), pung(27), pair(16)],
    { ...basic, seat: 2 },
  ),
  littleDragons: pattern(
    sets,
    'Little three dragons',
    '小三元',
    4,
    'Two dragon sets and a pair of the third dragon. The two sets also earn one each.',
    [chow(3), chow(18), pung(31), pung(32), pair(33)],
  ),
  draw: pattern(wins, 'Self-draw', '自摸', 1, 'Draw the tile that completes your hand yourself.', mixed, {
    ...basic,
    win: 'draw',
  }),
  last: pattern(
    wins,
    'Last tile',
    '海底撈月',
    1,
    'Win on the last playable draw or the discard immediately after it.',
    mixed,
    { ...basic, last: true },
  ),
  replacement: pattern(
    wins,
    'Kong replacement',
    '槓上開花',
    1,
    'Win on the replacement draw for a kong. You also earn self-draw.',
    [kong(5), chow(0), chow(12), chow(24), pair(19)],
    { ...basic, win: 'replacement' },
  ),
  rob: pattern(
    wins,
    'Robbing a kong',
    '搶槓',
    1,
    'Claim the fourth tile as someone adds it to an exposed pung.',
    [chow(0), chow(9), chow(24), pung(3), pair(13)],
    { ...basic, win: 'rob' },
  ),
  bare: pattern(
    garden,
    'No flowers',
    '無花',
    1,
    'Finish without flowers or seasons. This faan counts toward the minimum.',
    mixed,
    {},
  ),
  ownFlower: pattern(
    garden,
    'Own flower',
    '正花',
    1,
    'Your flower matches your seat number. East is 1, South 2, West 3 and North 4.',
    mixed,
    { flowers: [34] },
  ),
  ownSeason: pattern(
    garden,
    'Own season',
    '正季',
    1,
    'Your season matches your seat number, just like an own flower.',
    mixed,
    { flowers: [38] },
  ),
  flowers: pattern(
    garden,
    'All four flowers',
    '一台花',
    2,
    'Collect the four flowers. Add one more for your own flower.',
    mixed,
    { flowers: [34, 35, 36, 37] },
  ),
  seasons: pattern(
    garden,
    'All four seasons',
    '一台季',
    2,
    'Collect the four seasons. Add one more for your own season.',
    mixed,
    { flowers: [38, 39, 40, 41] },
  ),
  bigDragons: pattern(
    limit,
    'Big three dragons',
    '大三元',
    cap,
    'Make a set of each dragon, plus any fourth set and a pair.',
    [pung(31), pung(32), pung(33), chow(0), pair(4)],
  ),
  littleWinds: pattern(
    limit,
    'Little four winds',
    '小四喜',
    cap,
    'Three wind sets and a pair of the fourth wind.',
    [pung(27), pung(28), pung(29), chow(3), pair(30)],
  ),
  bigWinds: pattern(limit, 'Big four winds', '大四喜', cap, 'Four wind sets and any pair.', [
    pung(27),
    pung(28),
    pung(29),
    pung(30),
    pair(0),
  ]),
  honors: pattern(
    limit,
    'All honors',
    '字一色',
    cap,
    'Only winds and dragons in all four sets and the pair.',
    [pung(27), pung(28), pung(31), pung(32), pair(33)],
  ),
  terminals: pattern(
    limit,
    'All terminals',
    '清幺九',
    cap,
    'Only ones and nines in all four sets and the pair.',
    [pung(0), pung(8), pung(9), pung(17), pair(26)],
  ),
  concealed: pattern(
    limit,
    'Four concealed pungs',
    '四暗刻',
    cap,
    'Self-draw a hand with four concealed triplets. Concealed kongs count.',
    triplets,
    { ...basic, win: 'draw' },
  ),
  gates: pattern(
    limit,
    'Nine gates',
    '九蓮寶燈',
    cap,
    'Keep the hand concealed. Make 1112345678999 plus any extra tile of that suit.',
    [pung(0), chow(1), pair(4), chow(5), pung(8)],
  ),
  orphans: pattern(
    limit,
    'Thirteen orphans',
    '十三幺',
    cap,
    'One of every wind, dragon, one and nine, plus a second copy of any of those thirteen.',
    [orphans.slice(0, 6), orphans.slice(6, 10), orphans.slice(10), [33]],
  ),
}

export function example(key) {
  const { groups, setup } = patterns[key]
  return {
    ...setup,
    flowers: [...(setup.flowers ?? [])],
    tiles: (key === 'replacement' ? groups.slice(1) : groups).flat(),
    melds: key === 'replacement' ? [{ tiles: [...groups[0]], concealed: false }] : [],
  }
}
