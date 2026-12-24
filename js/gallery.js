const buttons = [...document.querySelectorAll('.features button')]
const preview = document.querySelector('#preview')
const viewer = document.querySelector('.viewer')
const big = viewer.querySelector('img')
let index = 0

function select(n) {
  index = (n + buttons.length) % buttons.length
  const { screen, alt } = buttons[index].dataset
  for (const image of [preview, big]) {
    image.src = 'assets/app/' + screen + '.webp'
    image.alt = alt
  }
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
}

buttons.forEach((button, i) => (button.onclick = () => select(i)))
document.querySelector('.enlarge').onclick = preview.onclick = () => {
  select(index)
  viewer.showModal()
}
viewer.querySelector('.close').onclick = () => viewer.close()
viewer.querySelector('.next').onclick = () => select(index + 1)
viewer.querySelector('.prev').onclick = () => select(index - 1)
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close()
}
viewer.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') select(index - 1)
  if (e.key === 'ArrowRight') select(index + 1)
}
