// v2: make the review interactive: live clock, working scorecard, stage control, filters.
(() => {
  const P = window.PR
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const behavior = () => (reduce.matches ? 'auto' : 'smooth')

  function tick() {
    for (const clock of $$('.clock[data-since]')) {
      const s = Math.max(0, Math.floor((Date.now() - Number(clock.dataset.since)) / 1000))
      $('.clock-time', clock).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
      clock.style.setProperty('--progress', Math.min(s / 480, 1))
      clock.classList.toggle('clock-over', s > 420)
    }
  }
  setInterval(tick, 1000)

  function toast(text) {
    const node = document.createElement('div')
    node.className = 'toast'
    node.setAttribute('role', 'status')
    node.dataset.hidden = ''
    node.innerHTML = '<svg class="i" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' + text
    document.body.append(node)
    requestAnimationFrame(() => requestAnimationFrame(() => { delete node.dataset.hidden }))
    setTimeout(() => { node.dataset.hidden = ''; setTimeout(() => node.parentNode?.removeChild(node), 300) }, 3200)
  }

  function bump(node) {
    if (!node) return
    node.classList.remove('bump'); void node.offsetWidth; node.classList.add('bump')
  }

  function scorecard() {
    const sheets = $$('.crit')
    if (!sheets.length || $('.crit input:disabled')) return
    const submit = $('.score-side [data-open]')
    const dock = $('.score-dock button')
    const firstOpen = (values, after) => {
      const later = values.findIndex((v, i) => !v && i > after)
      return later >= 0 ? later : values.findIndex(v => !v)
    }
    function update(changed) {
      const values = sheets.map(f => Number($('input:checked', f)?.value ?? 0))
      const filled = values.filter(Boolean).length
      const total = values.reduce((a, b) => a + b, 0)
      $('.total-n').textContent = total
      $('.score-dock b').textContent = total
      if (changed !== undefined) { bump($('.total-n')); bump($('.score-dock b')) }
      $('.score-dock span:nth-child(2)').textContent = filled + '/10'
      $('.score-count').textContent = filled + ' of 10 criteria scored'
      $$('.cell').forEach((cell, i) => { cell.classList.toggle('cell-set', !!values[i]); cell.textContent = values[i] || i + 1 })
      const next = firstOpen(values, changed ?? -1)
      sheets.forEach((f, i) => f.classList.toggle('crit-active', i === next))
      $$('.cell').forEach((c, i) => c.classList.toggle('cell-active', i === next))
      submit.disabled = dock.disabled = filled < 10
      $('.reason').textContent = filled < 10 ? `${10 - filled} criteria left to score.` : 'Submitting makes your scores final.'
      $$('.confirm-list b').forEach((b, i) => { b.textContent = values[i] || '–' })
      $('#confirm p b').textContent = total + ' / ' + P.max
      if (changed !== undefined && next >= 0 && next !== changed) sheets[next].scrollIntoView({ block: 'center', behavior: behavior() })
    }
    sheets.forEach((f, i) => f.addEventListener('change', () => update(i)))
    $$('.cell').forEach((cell, i) => cell.addEventListener('click', event => {
      event.preventDefault()
      sheets[i].scrollIntoView({ block: 'center', behavior: behavior() })
      $('input', sheets[i]).focus({ preventScroll: true })
    }))
    document.onkeydown = event => {
      if (!/^[1-5]$/.test(event.key) || event.target.closest('textarea, input[type=text], input[type=search]') || $('dialog[open]')) return
      const active = $('.crit-active')
      if (!active) return
      $(`input[value="${event.key}"]`, active).checked = true
      update(sheets.indexOf(active))
    }
    dock.addEventListener('click', () => submit.click())
    $('#confirm button[value=ok]').onclick = () => {
      sessionStorage.prToast = 'Ballot submitted for ' + $('.score-team').textContent + '. It is now final.'
      location.hash = 'score?state=submitted'
    }
    update()
  }

  function control() {
    const bring = $('.console-next .btn-live')
    if (!bring) return
    bring.addEventListener('click', () => {
      if (P.live.onStage >= P.teams.length) return
      P.live.onStage++
      P.live.onStageSince = new Date()
      sessionStorage.prToast = P.teams[P.live.onStage - 1].name + ' is on stage. Judges see it within 4 seconds.'
      location.hash = 'control?advanced=' + P.live.onStage
    })
  }

  function filters() {
    for (const seg of $$('.seg')) seg.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button) return
      $$('button', seg).forEach(b => b.setAttribute('aria-pressed', String(b === button)))
    })
  }

  function wire(params) {
    document.onkeydown = null
    if (sessionStorage.prToast) { toast(sessionStorage.prToast); delete sessionStorage.prToast }
    if (params?.get('advanced')) $$('.stage h1, .console h1, .console-team').forEach(n => n.classList.add('swap'))
    tick(); scorecard(); control(); filters()
    const now = $('.run-now')
    if (now && now.parentElement.scrollWidth > now.parentElement.clientWidth) now.parentElement.scrollLeft = now.offsetLeft - now.parentElement.offsetLeft - 14 - 4 * 38
  }
  document.addEventListener('pr:render', ({ detail }) => wire(detail.params))
  wire()
})()

// r3: live roster activate/deactivate and criteria reordering in the review.
document.addEventListener('click', event => {
  const toggle = event.target.closest('.roster-manage .row-actions .btn')
  if (toggle) {
    const row = toggle.closest('li'), off = !row.classList.contains('roster-off')
    row.classList.toggle('roster-off', off)
    const status = row.querySelector('.roster-status')
    status.querySelector('.chip')?.remove()
    if (off) status.insertAdjacentHTML('afterbegin', '<span class="chip">Inactive</span>')
    toggle.textContent = off ? 'Activate' : 'Deactivate'
    return
  }
  const move = event.target.closest('.cr-act .ghost-icon[aria-label^="Move"]')
  if (move && !move.disabled) {
    const row = move.closest('li'), up = move.getAttribute('aria-label').includes(' up')
    const other = up ? row.previousElementSibling : row.nextElementSibling
    if (!other || other.classList.contains('cr-editing')) return
    const h = other.getBoundingClientRect().height, rh = row.getBoundingClientRect().height
    up ? other.before(row) : other.after(row)
    for (const [el, from] of [[row, up ? h : -h], [other, up ? -rh : rh]]) {
      el.style.setProperty('--from', from + 'px'); el.classList.remove('cr-moved'); void el.offsetWidth; el.classList.add('cr-moved')
    }
    document.querySelectorAll('.cr-list > li').forEach((li, i) => { const n = li.querySelector('.num'); if (n) n.textContent = String(i + 1).padStart(2, '0') })
  }
})
