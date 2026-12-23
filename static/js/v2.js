(() => {
  const filters = document.querySelector('.filters')
  if (!filters) return
  const [input, select, toggle, count] = filters.children
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  const rows = [...document.querySelectorAll('.article-row')].map(row => ({
    row, text: normalize(row.textContent + ' ' + row.dataset.summary + ' ' + row.dataset.topics)
  }))
  const update = () => {
    const words = normalize(input.value).trim().split(/\s+/)
    let visible = 0
    for (const {row,text} of rows) {
      row.hidden = !(words.every(w => text.includes(w)) && row.dataset.topics.includes(select.value))
      if (!row.hidden) visible++
    }
    count.textContent = visible + ' / ' + rows.length
  }
  filters.hidden = false
  input.oninput = select.onchange = update
  toggle.onclick = () => toggle.setAttribute('aria-pressed',String(document.querySelector('.index-list').classList.toggle('compact')))
  update()
  const focusSearch = () => { if (location.hash === '#recherche') input.focus() }
  window.addEventListener('hashchange', focusSearch)
  document.querySelector('.lookup').addEventListener('click', () => input.focus())
  focusSearch()
})();

(() => {
  const path = new URLSearchParams(location.search).get('path')
  if (!path) return
  const links = [...document.querySelectorAll('[data-guide]')].filter(nav => nav.dataset.guide === path)
  if (!links.length) return
  links.forEach(nav => { nav.hidden = false })
  document.querySelectorAll('.language-switcher a').forEach(a => {
    const target = new URL(a.href)
    target.searchParams.set('path',path)
    a.href = target.href
  })
})()
