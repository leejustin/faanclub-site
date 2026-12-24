// Use the same wind values as the full scoring chart.
import { patterns, winds } from './patterns.js'

const seat = document.querySelector('#seat')
const round = document.querySelector('#round')
const points = document.querySelector('#points')

function update() {
  const fromSeat = seat.value === 'East' ? patterns.seat.value : 0
  const fromRound = round.value === 'East' ? patterns.round.value : 0
  points.value = fromSeat + fromRound + ' faan'
}

for (const select of [seat, round]) {
  for (const wind of winds) select.add(new Option(wind, wind))
  select.addEventListener('change', update)
}
update()
document.querySelector('.example-controls').hidden = false
document.querySelector('.example figcaption').textContent =
  'Try changing your seat or the round. The tiles stay the same.'
