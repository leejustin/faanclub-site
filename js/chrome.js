// Static pages can live at the domain root or under the GitHub Pages project path.
const store = 'https://apps.apple.com/app/id6823832084'
const pages = [
  ['./#app', 'The app'],
  ['./#story', 'The story'],
  ['play.html', 'Play solo'],
  ['speed.html', 'Speed drill'],
  ['scoring.html', 'Scoring chart'],
  ['calculator.html', 'Calculator'],
]
const logo = `<a class="brand" href="./" aria-label="Faan Club home"><img src="assets/app/apple-touch-icon.png" alt="" width="40" height="40">Faan Club</a>`
const links = pages
  .map(
    ([path, title]) =>
      `<a href="${path}"${location.pathname.endsWith('/' + path) ? ' aria-current="page"' : ''}>${title}</a>`,
  )
  .join('')

class ClubHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
    <header class="site-head wrap">
      ${logo}
      <nav id="site-nav" aria-label="Main">${links}</nav>
      <a href="${store}" class="download"><img src="assets/app-store.svg" alt="Download on the App Store" width="133" height="45"></a>
      <button class="menu" type="button" aria-controls="site-nav" aria-label="Open navigation" aria-expanded="false"><i></i><i></i></button>
    </header>`
    const menu = this.querySelector('.menu')
    const close = () => {
      menu.setAttribute('aria-expanded', 'false')
      menu.setAttribute('aria-label', 'Open navigation')
      this.removeAttribute('open')
    }
    menu.onclick = () => {
      if (this.hasAttribute('open')) return close()
      this.setAttribute('open', '')
      menu.setAttribute('aria-expanded', 'true')
      menu.setAttribute('aria-label', 'Close navigation')
      this.querySelector('nav a').focus()
    }
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target)) close()
    })
    document.addEventListener('focusin', (e) => {
      if (!this.contains(e.target)) close()
    })
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.hasAttribute('open')) {
        close()
        menu.focus()
      }
    })
  }
}

class ClubFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
    <footer class="wrap site-foot">
      ${logo}
      <nav aria-label="Footer">${links}</nav>
      <div class="fine"><span>© 2026 Justin Lee</span><a href="support.html">Support</a><a href="privacy.html">Privacy policy</a></div>
    </footer>`
  }
}

customElements.define('club-header', ClubHeader)
customElements.define('club-footer', ClubFooter)
