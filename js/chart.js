import { patterns, limit } from './patterns.js'
import { grouped } from './tiles.js'

const search = document.querySelector('#search')
const category = document.querySelector('#category')
const chart = document.querySelector('#chart')
const sections = [...new Set(Object.values(patterns).map((item) => item.category))]
for (const title of sections) category.add(new Option(title, title))

function render() {
  const term = search.value.trim().toLowerCase()
  let count = 0
  chart.innerHTML = sections
    .map((title) => {
      if (category.value && category.value !== title) return ''
      const rows = Object.entries(patterns).filter(
        ([, p]) =>
          p.category === title &&
          [p.name, p.chinese, p.description, p.category, p.value + ' faan']
            .join(' ')
            .toLowerCase()
            .includes(term),
      )
      count += rows.length
      if (!rows.length) return ''
      return `<section class="patterns">
      <h2>${title}<small>${title === limit ? '10 faan total' : 'Faan'}</small></h2>
      ${rows
        .map(([key, p]) => {
          const groups = ['ownFlower', 'ownSeason', 'flowers', 'seasons'].includes(key)
            ? [p.setup.flowers]
            : p.groups
          return `<a id="${key}" href="calculator.html?example=${key}" class="pattern" aria-label="${p.name}, ${p.chinese}, ${p.value} faan. ${p.description} Score this example">
          <div><h3>${p.name} <span lang="zh-HK">${p.chinese}</span></h3><p>${p.description}</p></div>
          <div class="mini" aria-hidden="true">${grouped(groups)}</div>
          <strong>${p.value}</strong><i class="diagonal"></i>
        </a>`
        })
        .join('')}
    </section>`
    })
    .join('')
  document.querySelector('#count').textContent = count === 1 ? '1 pattern' : count + ' patterns'
  document.querySelector('#no-matches').hidden = count !== 0
}

function showAll() {
  search.value = category.value = ''
  render()
}
search.oninput = category.onchange = render
document.querySelector('#reset').onclick = showAll
document.querySelector('#print').onclick = () => window.print()
render()
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' })
