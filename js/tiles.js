import { nameOf } from './patterns.js'

export const range = (size, start = 0) => Array.from({ length: size }, (_, i) => i + start)

export function face(n, label = true) {
  const index = n < 27 ? (n % 9) + 1 : n < 31 ? 'ESWN'[n - 27] : ''
  return `<span class="tile${index && label ? ' numbered' : ''}">
    <img src="assets/tiles/${n}.svg" alt="${nameOf(n)}" draggable="false">
    ${label && index ? `<b aria-hidden="true">${index}</b>` : ''}
  </span>`
}
export const faces = (tiles, label = true) => tiles.map((n) => face(n, label)).join('')
export const names = (tiles) => tiles.map(nameOf).join(', ')

export function grouped(groups) {
  return groups.map((g) => `<span class="set">${faces(g, false)}</span>`).join('')
}

export function scoreLines(score) {
  const lines = score.lines
    .map(
      ({ key, name, value, qualifies }) => `
    <li><a href="scoring.html#${key}">${name}</a>${qualifies ? '' : '<small>Bonus</small>'}
    <strong>+${value}</strong></li>`,
    )
    .join('')
  const capped =
    score.sum > score.total ? `<li>10-faan cap<strong>−${score.sum - score.total}</strong></li>` : ''
  return `<ul class="breakdown">${lines}${capped}</ul>`
}
