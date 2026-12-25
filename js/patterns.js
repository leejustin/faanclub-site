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
    'A complete hand worth 0 faan. You can win with it if your table has no minimum.',
  ),
  chows: pattern(
    shape,
    'All chows',
    '平糊',
    1,
    'Four runs of three and a pair. The pair can’t be dragons, your seat wind or the round wind.',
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
    'One suit plus winds or dragons. Here it’s dots and Red Dragons.',
    [chow(0), chow(3), pung(8), pung(31), pair(6)],
    {},
  ),
  pairs: pattern(
    shape,
    'Seven pairs',
    '七對子',
    4,
    'If your table allows it, you can win with seven different pairs and no called sets. Four of a kind can’t count twice.',
    [0, 2, 6, 12, 18, 26, 32].map(pair),
    { ...basic, sevenPairs: true },
  ),
  full: pattern(shape, 'Full flush', '清一色', 6, 'All dots, all bamboo or all characters.', [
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
    'Count 1 faan for each pung or kong of red, green or white dragons.',
    [chow(0), chow(9), pung(22), pung(31), pair(13)],
  ),
  seat: pattern(
    sets,
    'Seat wind',
    '門風',
    1,
    'A pung or kong of your own wind. It counts twice if it’s also the round wind.',
    [chow(1), chow(11), chow(23), pung(28), pair(22)],
    { seat: 1, flowers: [34] },
  ),
  round: pattern(
    sets,
    'Round wind',
    '圈風',
    1,
    'A pung or kong of the round wind counts for anyone at the table.',
    [chow(0), chow(3), pung(11), pung(27), pair(16)],
    { ...basic, seat: 2 },
  ),
  littleDragons: pattern(
    sets,
    'Little three dragons',
    '小三元',
    4,
    'Two dragon sets and a pair of the third color. Count 4 faan for the pattern and 1 more for each dragon set.',
    [chow(3), chow(18), pung(31), pung(32), pair(33)],
  ),
  draw: pattern(wins, 'Self-draw', '自摸', 1, 'You drew the winning tile yourself.', mixed, {
    ...basic,
    win: 'draw',
  }),
  last: pattern(
    wins,
    'Last tile',
    '海底撈月',
    1,
    'You won on the last draw or the discard that followed it.',
    mixed,
    { ...basic, last: true },
  ),
  replacement: pattern(
    wins,
    'Kong replacement',
    '槓上開花',
    1,
    'You won on the replacement tile you drew after declaring a kong. Add 1 more for self-draw.',
    [kong(5), chow(0), chow(12), chow(24), pair(19)],
    { ...basic, win: 'replacement' },
  ),
  rob: pattern(
    wins,
    'Robbing a kong',
    '搶槓',
    1,
    'Someone added a fourth tile to an open pung, and you claimed that tile to win.',
    [chow(0), chow(9), chow(24), pung(3), pair(13)],
    { ...basic, win: 'rob' },
  ),
  bare: pattern(
    garden,
    'No flowers',
    '無花',
    1,
    'You drew no flowers or seasons. This point always counts toward the minimum.',
    mixed,
    {},
  ),
  ownFlower: pattern(
    garden,
    'Own flower',
    '正花',
    1,
    'Flower 1 goes with East, 2 with South, 3 with West and 4 with North.',
    mixed,
    { flowers: [34] },
  ),
  ownSeason: pattern(
    garden,
    'Own season',
    '正季',
    1,
    'Season 1 goes with East, 2 with South, 3 with West and 4 with North.',
    mixed,
    { flowers: [38] },
  ),
  flowers: pattern(
    garden,
    'All four flowers',
    '一台花',
    2,
    'Count 2 faan for the full set and 1 more for your own flower.',
    mixed,
    { flowers: [34, 35, 36, 37] },
  ),
  seasons: pattern(
    garden,
    'All four seasons',
    '一台季',
    2,
    'Count 2 faan for the full set and 1 more for your own season.',
    mixed,
    { flowers: [38, 39, 40, 41] },
  ),
  bigDragons: pattern(
    limit,
    'Big three dragons',
    '大三元',
    cap,
    'A set of each dragon, plus any fourth set and a pair.',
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
  bigWinds: pattern(limit, 'Big four winds', '大四喜', cap, 'A set of each wind and any pair.', [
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
    'Every tile is a wind or a dragon.',
    [pung(27), pung(28), pung(31), pung(32), pair(33)],
  ),
  terminals: pattern(
    limit,
    'All terminals',
    '清幺九',
    cap,
    'Every tile is a 1 or a 9.',
    [pung(0), pung(8), pung(9), pung(17), pair(26)],
  ),
  concealed: pattern(
    limit,
    'Four concealed pungs',
    '四暗刻',
    cap,
    'You kept all four pungs concealed and drew the winning tile yourself. Concealed kongs count too.',
    triplets,
    { ...basic, win: 'draw' },
  ),
  gates: pattern(
    limit,
    'Nine gates',
    '九蓮寶燈',
    cap,
    'In one suit, you need three 1s, three 9s, one each of 2 through 8 and one extra tile. Keep the hand concealed.',
    [pung(0), chow(1), pair(4), chow(5), pung(8)],
  ),
  orphans: pattern(
    limit,
    'Thirteen orphans',
    '十三幺',
    cap,
    'A 1 and a 9 in each suit, all four winds and all three dragons. Pair any one of them.',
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
