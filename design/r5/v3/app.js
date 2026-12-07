/* PitchRank r5 prototype. Static, hash-routed, no build step. */
(function () {
  const D = window.PR
  const $ = (s, el = document) => el.querySelector(s)
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const pad = n => String(n).padStart(2, '0')

  const P = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V2h12v7"/><rect width="12" height="8" x="6" y="14"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  }
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`

  /* ---------- derived data ---------- */
  const activeTeams = D.teams.filter(t => t.active)
  const live = (() => {
    const required = activeTeams.length * D.judges.length
    let submitted = 0, owed = 0
    activeTeams.forEach(t => t.ballots.forEach(b => { if (b === 'in') submitted++; if (b === 'owed') owed++ }))
    return { required, submitted, owed, onStage: D.teams.find(t => t.pitch === D.ON_STAGE), next: D.teams.find(t => t.pitch === D.ON_STAGE + 1) }
  })()
  const chase = D.judges.map((j, ji) => ({ j, owed: activeTeams.filter(t => t.ballots[ji] === 'owed'), done: activeTeams.filter(t => t.ballots[ji] === 'in').length }))
    .sort((a, b) => b.owed.length - a.owed.length)
  const ME = 1
  const myOwed = activeTeams.filter(t => t.ballots[ME] === 'owed')

  const eventById = id => D.events.find(e => e.id === id)
  const sectionsFor = e => e.stage === 'setup'
    ? [['setup', 'Setup'], ['teams', 'Teams', e.teams], ['judges', 'Judges', e.judges], ['criteria', 'Criteria', e.criteria]]
    : e.stage === 'judging'
      ? [['control', 'Control room'], ['teams', 'Teams', e.teams], ['judges', 'Judges', e.judges], ['criteria', 'Criteria', e.criteria], ['results', 'Results']]
      : [['results', 'Results'], ['teams', 'Teams', e.teams], ['judges', 'Judges', e.judges], ['criteria', 'Criteria', e.criteria]]
  const stageBadge = e => e.stage === 'judging' ? '<span class="badge live"><i></i>Judging</span>'
    : e.stage === 'setup' ? '<span class="badge">Setup</span>' : `<span class="badge ok">${ic('check')}Closed</span>`

  /* ---------- shell ---------- */
  const brand = '<a class="brand" href="#/events"><span class="mark"><i></i><i></i><i></i></span><span>PitchRank</span></a>'

  function orgBar(e, section) {
    const label = e ? e.name : 'All events'
    const sub = e ? (e.current ? 'Current event' : e.stage === 'setup' ? 'Not current' : 'Read only') : D.events.length + ' events'
    const items = D.events.map(x => `<a class="menu-item" href="#/e/${x.id}" ${e && x.id === e.id ? 'aria-current="true"' : ''}>
        <span class="grow"><strong>${esc(x.name)}</strong><small>${esc(x.edition)} · ${x.current ? 'Current' : x.stage === 'setup' ? 'Setup' : 'Closed'}</small></span>${stageBadge(x)}</a>`).join('')
    const tabs = e ? `<div class="tabs-row"><div class="bar-row">
        <nav class="tabs" aria-label="${esc(e.name)} sections">${sectionsFor(e).map(([k, l, c]) =>
          `<a class="tab" href="#/e/${e.id}/${k}" ${k === section ? 'aria-current="page"' : ''}>${k === 'control' ? '<i class="live-dot"></i>' : ''}${l}${c !== undefined ? `<span class="count">${c}</span>` : ''}</a>`).join('')}</nav>
        ${lifecycle(e)}
        ${e.stage === 'judging' ? '<span class="fresh"><i></i>Live · updated just now</span>' : ''}
      </div></div>` : ''
    return `<header class="bar">
      <div class="bar-row">
        ${brand}<span class="bar-sep"></span>
        <div class="switcher">
          <button class="switcher-btn" data-menu="ev" aria-haspopup="menu" aria-expanded="false">
            ${e && e.stage === 'judging' ? '<span class="badge live" style="padding:0 7px"><i></i></span>' : ic('calendar')}
            <strong>${esc(label)}</strong><small>${sub}</small>${ic('down')}
          </button>
          <div class="menu" data-menu-panel="ev" role="menu">
            <div class="menu-label">Switch event</div>${items}<hr>
            <a class="menu-item" href="#/events"><span class="grow"><strong>All events</strong><small>Compare events and create a new one</small></span>${ic('right')}</a>
          </div>
        </div>
        <div class="bar-end">
          <div class="switcher">
            <button class="account" data-menu="acct" aria-haspopup="menu" aria-expanded="false"><span class="avatar">OR</span><span class="account-name">Organizer<small>Admin</small></span>${ic('down')}</button>
            <div class="menu menu-right" data-menu-panel="acct" role="menu"><a class="menu-item" href="#/signin">${ic('logout')}<span class="grow"><strong>Sign out</strong></span></a></div>
          </div>
        </div>
      </div>${tabs}</header>`
  }

  function lifecycle(e) {
    const order = ['setup', 'judging', 'closed']
    const at = order.indexOf(e.stage)
    const names = ['Setup', 'Judging', 'Closed']
    return `<div class="lifecycle" aria-label="Event stage: ${names[at]}">${names.map((n, i) =>
      `${i ? '<b></b>' : ''}<span class="${i < at ? 'done' : i === at ? 'now' + (e.stage === 'judging' ? ' live' : '') : ''}"><i></i>${n}</span>`).join('')}</div>`
  }

  function judgeBar(section) {
    const tabs = [['desk', 'Desk'], ['teams', 'Teams'], ['board', 'Leaderboard']]
    return `<header class="bar">
      <div class="bar-row">${brand.replace('#/events', '#/j/desk')}<span class="bar-sep"></span>
        <span class="switcher-btn" style="cursor:default"><span class="badge live" style="padding:0 7px"><i></i></span><strong>RIXON 27</strong><small>Judging open</small></span>
        <div class="bar-end"><div class="switcher">
          <button class="account" data-menu="acct" aria-haspopup="menu" aria-expanded="false"><span class="avatar">AH</span><span class="account-name">Ahmad Hassan<small>Judge</small></span>${ic('down')}</button>
          <div class="menu menu-right" data-menu-panel="acct" role="menu"><a class="menu-item" href="#/signin">${ic('logout')}<span class="grow"><strong>Sign out</strong></span></a></div>
        </div></div>
      </div>
      <div class="tabs-row"><div class="bar-row">
        <nav class="tabs" aria-label="Judge">${tabs.map(([k, l]) => `<a class="tab" href="#/j/${k}" ${k === section ? 'aria-current="page"' : ''}>${l}${k === 'teams' && myOwed.length ? `<span class="count">${myOwed.length} owed</span>` : ''}</a>`).join('')}</nav>
        <span class="fresh" style="margin-left:auto"><i></i>Live · updated just now</span>
      </div></div></header>`
  }

  /* ---------- shared pieces ---------- */
  function runOfShow(mode) {
    return `<section class="ros" aria-label="Run of show">
      <div class="ros-head"><h2>Run of show</h2><p>${mode === 'judge'
        ? `${activeTeams.filter(t => t.ballots[ME] === 'in').length} of ${activeTeams.length} scored by you`
        : `Pitch ${D.ON_STAGE} of ${D.teams.length} · each block fills as ballots arrive`}</p></div>
      <div class="ros-track">${D.teams.map(t => {
        let cls = '', tick = '', fill = 0
        const inCount = t.ballots.filter(b => b === 'in').length
        if (!t.active) { cls = 'inactive'; tick = 'Off' }
        else if (t.pitch === D.ON_STAGE) { cls = 'onstage'; tick = 'Live' }
        else if (mode === 'judge') {
          const b = t.ballots[ME]
          if (b === 'in') { cls = 'complete'; tick = D.myScores[t.pitch] ? String(D.myScores[t.pitch]) : ic('check') }
          else if (b === 'owed') { cls = 'partial'; tick = 'Owed'; fill = 1 }
        } else if (t.pitch < D.ON_STAGE) {
          if (inCount === D.judges.length) { cls = 'complete'; tick = inCount + '/' + D.judges.length }
          else { cls = 'partial'; tick = inCount + '/' + D.judges.length; fill = inCount / D.judges.length }
        }
        const href = mode === 'judge' ? `#/j/team/${t.id}` : `#/e/rixon27/teams`
        return `<a class="seg-pitch ${cls}" href="${href}" title="${pad(t.pitch)} ${esc(t.name)}${tick ? ' · ' + tick : ''}">
          ${fill ? `<span class="fill" style="height:${Math.round(fill * 100)}%"></span>` : ''}
          <span class="no">${pad(t.pitch)}</span><span class="tick">${tick}</span></a>`
      }).join('')}</div>
      <div class="legend">${mode === 'judge'
        ? '<span><i class="k-complete"></i>Scored</span><span><i class="k-partial"></i>Owed, still open</span><span><i class="k-onstage"></i>On stage</span><span><i></i>Not pitched yet</span>'
        : '<span><i class="k-complete"></i>All ballots in</span><span><i class="k-partial"></i>Ballots missing</span><span><i class="k-onstage"></i>On stage</span><span><i></i>Not pitched yet</span><span><i class="k-inactive"></i>Inactive</span>'}</div>
    </section>`
  }

  const initials = n => n.replace('Engr. ', '').split(' ').map(p => p[0]).slice(0, 2).join('')

  /* ---------- organizer pages ---------- */
  function pageEvents() {
    const cur = D.events.find(e => e.current)
    return `<div class="page">
      <div class="head"><div><h1>Events</h1><p>Judges can only sign in to the current event.</p></div>
        <div class="head-actions"><button class="btn btn-primary" data-open="new-event">${ic('plus')}New event</button></div></div>
      <section class="current-card" aria-label="Current event">
        <div><div style="display:flex;gap:8px;align-items:center"><span class="badge dark" style="background:var(--stage-2)">Current event</span>${stageBadge(cur)}</div>
          <h2 class="display">${esc(cur.name)}</h2><p class="sub">${esc(cur.edition)} · ${cur.date}</p>
          <div class="stats"><div><small>Teams</small><strong>${cur.active} <span>active of ${cur.teams}</span></strong></div><div><small>Judges</small><strong>${cur.judges}</strong></div>
            <div><small>Criteria</small><strong>${cur.criteria}</strong></div><div><small>Ballots</small><strong>${live.submitted} <span>of ${live.required}</span></strong></div></div></div>
        <a class="btn btn-white btn-lg" href="#/e/${cur.id}/control">Open control room ${ic('arrow')}</a>
      </section>
      <section class="panel"><div class="panel-head"><h2>All events</h2><p>Closed events are read only</p></div>
        <table class="table stack"><thead><tr><th>Event</th><th>Stage</th><th class="num">Teams</th><th class="num">Judges</th><th>Outcome</th><th></th></tr></thead><tbody>
        ${D.events.map(e => `<tr class="clickable" data-href="#/e/${e.id}">
          <td><div class="cell-title"><strong>${esc(e.name)}${e.current ? ' <span class="badge dark" style="height:20px;margin-left:6px">Current</span>' : ''}</strong><small>${esc(e.edition)} · ${e.date}</small></div></td>
          <td>${stageBadge(e)}</td><td class="num hide-sm">${e.active}</td><td class="num hide-sm">${e.judges}</td>
          <td class="hide-sm">${e.winner ? `<span class="muted">Winner</span> <strong>${esc(e.winner)}</strong>` : e.stage === 'judging' ? `${live.submitted} of ${live.required} ballots` : '<span class="muted">' + (e.judges ? 'Ready to judge' : 'Needs judges') + '</span>'}</td>
          <td class="num hide-sm">${ic('right')}</td></tr>`).join('')}
        </tbody></table></section>
    </div>`
  }

  function pageSetup(e) {
    const steps = [
      { k: 'done', h: 'Teams', p: `${e.active} teams, all active. Pitch order 01–${pad(e.active)}.`, a: `<a class="btn btn-secondary" href="#/e/${e.id}/teams">Review teams</a>` },
      { k: 'todo', h: 'Judges', p: 'No judges yet. Add 1 to 20 judges; each gets a private sign-in ID.', a: `<button class="btn btn-primary" data-open="add-judge">${ic('plus')}Add judge</button>` },
      { k: 'done', h: 'Criteria', p: `${e.criteria} criteria, each scored 1–5. Up to ${e.criteria * 5} points per judge.`, a: `<a class="btn btn-secondary" href="#/e/${e.id}/criteria">Review criteria</a>` },
      { k: 'locked', h: 'Make it the current event', p: 'Judges sign in to the current event only.', why: 'RIXON 27 is judging. This unlocks when RIXON 27 closes.', a: `<button class="btn btn-secondary" disabled>${ic('lock')}Make current</button>` },
      { k: 'locked', h: 'Start judging', p: 'Opens scoring for every judge. Teams and judges can still be added after.', why: 'Needs at least one judge and the current-event step.', a: `<button class="btn" disabled>Start judging</button>` },
    ]
    const ready = steps.filter(s => s.k === 'done').length
    return `<div class="page">
      <div class="head"><div><h1>Get ${esc(e.name)} ready</h1><p>Work down the list. Each step says what is missing; the last one opens judging.</p></div></div>
      <div class="grid-2">
        <section class="panel checklist" aria-label="Setup steps">${steps.map((s, i) => `
          <div class="step ${s.k}"><span class="step-no">${s.k === 'done' ? ic('check') .replace('class="i ', 'class="i ') : pad(i + 1)}</span>
            <div><h3>${s.h}${s.k === 'done' ? '<span class="badge ok">Done</span>' : s.k === 'todo' ? '<span class="badge warn">Next step</span>' : ''}</h3><p>${s.p}</p>
            ${s.why ? `<div class="why">${ic('lock')}${s.why}</div>` : ''}</div>${s.a}</div>`).join('')}
        </section>
        <aside class="panel">
          <div class="ready-meter"><span class="muted" style="font-size:13px;font-weight:600">Readiness</span>
            <div><span class="display">${ready}</span><span class="muted" style="font-size:18px"> / ${steps.length}</span></div>
            <div class="pips">${steps.map(s => `<i class="${s.k === 'done' ? 'on' : ''}"></i>`).join('')}</div></div>
          <dl class="facts"><div><dt>Event</dt><dd>${esc(e.name)} · ${esc(e.edition)}</dd></div><div><dt>Scorecard</dt><dd>${e.criteria} × 1–5</dd></div>
            <div><dt>Ballots when judging</dt><dd>teams × judges</dd></div><div><dt>Created</dt><dd>${e.date.replace('Created ', '')}</dd></div></dl>
        </aside>
      </div></div>`
  }

  function pageControl() {
    const t = live.onStage, n = live.next
    const behind = chase.filter(c => c.owed.length), upToDate = chase.filter(c => !c.owed.length)
    const pct = v => (v / live.required * 100).toFixed(1) + '%'
    return `<div class="page">
      <section class="stage" aria-label="On stage">
        <div class="stage-main"><h1 class="display stage-name"><span class="n">${pad(t.pitch)}</span>${esc(t.name)}</h1>
          <p class="stage-status"><span class="on"><i class="pulse"></i>On stage</span><span class="stage-sub">${esc(t.project)}</span><i class="dot"></i><span>Pitch ${t.pitch} of ${D.teams.length}</span></p></div>
        <div class="stage-side"><span class="label">Up next</span><div class="next-team"><span class="chip">${pad(n.pitch)}</span>${esc(n.name)}</div>
          <button class="btn btn-live btn-lg" data-act="next">Bring ${esc(n.name)} on stage ${ic('arrow')}</button>
          <div class="stage-actions"><button class="btn btn-on-dark">${ic('left')}Previous</button><button class="btn btn-on-dark" data-open="jump">Jump to…</button>
            <div class="switcher" style="flex:none"><button class="btn btn-on-dark btn-icon" data-menu="stage" aria-label="More stage actions">${ic('more')}</button>
              <div class="menu menu-right" data-menu-panel="stage"><button class="menu-item"><span class="grow"><strong>Clear stage</strong><small>Nobody on stage, e.g. during a break</small></span></button></div></div></div>
        </div>
      </section>
      ${runOfShow('org')}
      <div class="grid-2">
        <section class="panel" aria-label="Judges behind">
          <div class="panel-head"><div><h2>Who to chase</h2><p>Ballots owed for teams that already pitched</p></div><span class="badge warn">${live.owed} owed</span></div>
          <div class="chase">${behind.map(c => `<div class="chase-row"><span class="avatar soft">${initials(c.j.name)}</span>
            <div class="who"><strong>${esc(c.j.name)}</strong><small>${c.j.paused ? 'Sign-in paused · ' : ''}${c.done} of ${activeTeams.length} in</small></div>
            <div class="owed-list">${c.owed.map(o => `<span class="owed"><b>${pad(o.pitch)}</b>${esc(o.name)}</span>`).join('')}</div>
            <span class="badge warn">${c.owed.length}</span></div>`).join('')}</div>
          <div class="chase-ok"><span class="faces">${upToDate.map(c => `<span class="avatar soft">${initials(c.j.name)}</span>`).join('')}</span>${upToDate.length} judges are up to date</div>
        </section>
        <section class="panel" aria-label="Ballots">
          <div class="tally"><span class="muted" style="font-size:13px;font-weight:600">Ballots in</span>
            <div class="tally-num"><span class="display">${live.submitted}</span><span>of ${live.required}</span></div>
            <div class="tally-bar" role="img" aria-label="${live.submitted} in, ${live.owed} owed"><b style="width:${pct(live.submitted)}"></b><s style="width:${pct(live.owed)}"></s></div>
            <div class="tally-rows"><div><span>Submitted</span><strong>${live.submitted}</strong></div><div><span>Owed for pitched teams</span><strong>${live.owed}</strong></div><div><span>Teams still to pitch</span><strong>${activeTeams.filter(x => x.pitch >= D.ON_STAGE).length}</strong></div></div></div>
          <div class="close-box"><button class="btn btn-lg" disabled style="width:100%">Close judging · ${live.required - live.submitted} ballots to go</button>
            <p>${ic('info')}Closing locks every score and publishes final results. It unlocks when all ${live.required} ballots are in.</p></div>
        </section>
      </div>
      <section class="panel" aria-label="Ballot matrix">
        <div class="panel-head"><div><h2>Ballot matrix</h2><p>Every team against every judge</p></div>
          <div class="seg" role="group"><button aria-pressed="true">All teams</button><button aria-pressed="false">Missing only <span>${activeTeams.filter(x => x.ballots.includes('owed')).length}</span></button></div></div>
        <div class="matrix-wrap"><table class="matrix"><thead><tr><th class="team-col">Team</th>${D.judges.map(j => `<th title="${esc(j.name)}">${initials(j.name)}</th>`).join('')}<th class="in-col">In</th></tr></thead><tbody>
          ${activeTeams.map(x => `<tr class="${x.pitch === D.ON_STAGE ? 'onstage' : ''}"><td class="team-col"><div><span class="chip">${pad(x.pitch)}</span>${esc(x.name)}${x.pitch === D.ON_STAGE ? '<span class="badge live" style="height:20px"><i></i>On stage</span>' : ''}</div></td>
            ${x.ballots.map((b, ji) => `<td><span class="cell ${b}" title="${esc(D.judges[ji].name)}: ${b === 'in' ? 'submitted' : b === 'owed' ? 'owed' : 'not pitched yet'}">${b === 'in' ? ic('check') : ''}</span></td>`).join('')}
            <td class="in-col">${x.ballots.filter(b => b === 'in').length}/${D.judges.length}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="panel-body" style="padding-top:14px"><div class="legend"><span><i class="k-complete"></i>Submitted</span><span><i class="k-partial"></i>Owed</span><span><i style="border-style:dashed"></i>Not pitched yet</span><span>1 inactive team hidden</span></div></div>
      </section>
    </div>`
  }

  function teamsFor(e) { return e.id === 'health' ? D.teams.slice(0, 6) : e.id === 'rixon26' ? D.teams.slice(0, 20) : D.teams }

  function pageTeams(e) {
    const list = teamsFor(e), judging = e.stage === 'judging', editable = e.stage !== 'closed'
    const inactive = list.filter(t => !t.active).length
    return `<div class="page">
      <div class="head"><div><h1>Teams</h1><p>${judging ? 'Pitch order runs top to bottom. You can still add or deactivate teams while judging.' : editable ? 'Pitch order runs top to bottom. Click a team to see or edit its details.' : 'Read only. This event is closed.'}</p></div>
        ${editable ? `<div class="head-actions"><button class="btn btn-secondary" data-open="import">${ic('upload')}Import CSV</button><button class="btn btn-primary" data-open="add-team">${ic('plus')}Add team</button></div>` : ''}</div>
      <div class="toolbar"><div class="seg" role="group"><button aria-pressed="true">All <span>${list.length}</span></button><button aria-pressed="false">Active <span>${list.length - inactive}</span></button><button aria-pressed="false">Inactive <span>${inactive}</span></button></div>
        <label class="search">${ic('search')}<input placeholder="Search team, entry ID or track" aria-label="Search teams"></label></div>
      <section class="panel"><table class="table stack"><thead><tr><th>Pitch</th><th>Team</th><th>Track</th><th class="num">Members</th>${judging ? '<th>Ballots</th>' : ''}<th>Status</th>${editable ? '<th></th>' : ''}</tr></thead><tbody>
        ${list.map(t => {
          const n = t.ballots.filter(b => b === 'in').length
          return `<tr class="clickable" data-drawer="${t.id}" ${t.active ? '' : 'style="opacity:.6"'}>
            <td><span class="chip">${pad(t.pitch)}</span></td>
            <td><div class="cell-title"><strong>${esc(t.name)}</strong><small>${t.entry} · ${esc(t.project)}</small></div></td>
            <td class="hide-sm">${esc(t.track)}</td><td class="num hide-sm">${t.size}</td>
            ${judging ? `<td class="hide-sm"><div class="progress-cell"><span>${t.active ? n + '/' + D.judges.length : '—'}</span><div class="bar-track" style="width:90px"><b style="width:${n / D.judges.length * 100}%"></b></div></div></td>` : ''}
            <td>${t.pitch === D.ON_STAGE && judging ? '<span class="badge live"><i></i>On stage</span>' : t.active ? '<span class="muted" style="font-size:13px">Active</span>' : '<span class="badge">Inactive</span>'}</td>
            ${editable ? `<td class="num hide-sm"><button class="btn btn-ghost btn-icon" aria-label="Actions for ${esc(t.name)}">${ic('more')}</button></td>` : ''}</tr>`
        }).join('')}
      </tbody></table></section></div>`
  }

  function pageJudges(e) {
    const js = e.id === 'health' ? [] : e.id === 'rixon26' ? D.judges.slice(0, 3) : D.judges
    const editable = e.stage !== 'closed'
    if (!js.length) return `<div class="page">
      <div class="head"><div><h1>Judges</h1><p>Each event has its own judges. Add 1 to 20.</p></div></div>
      <section class="panel" style="padding:48px var(--pad);display:grid;justify-items:center;text-align:center;gap:12px">
        <span class="display" style="font-size:56px;color:var(--gray-300)">0 / 20</span>
        <h2 style="font-size:20px;font-weight:700;letter-spacing:-.02em">No judges yet</h2>
        <p class="muted" style="max-width:46ch">Add a judge to get a sign-in ID and password you can share with them privately. Judges only see this event once it is current.</p>
        <button class="btn btn-primary btn-lg" data-open="add-judge">${ic('plus')}Add the first judge</button></section></div>`
    return `<div class="page">
      <div class="head"><div><h1>Judges</h1><p>${js.length} of 20 judges. Sign-in IDs only work for ${esc(e.name)}.</p></div>
        ${editable ? `<div class="head-actions"><button class="btn btn-primary" data-open="add-judge">${ic('plus')}Add judge</button></div>` : ''}</div>
      <section class="panel"><table class="table stack"><thead><tr><th>Judge</th><th>Sign-in ID</th><th>Ballots</th><th>Sign-in</th>${editable ? '<th></th>' : ''}</tr></thead><tbody>
        ${js.map((j, i) => {
          const c = chase.find(x => x.j.id === j.id)
          const done = e.stage === 'closed' ? 23 : c.done, total = e.stage === 'closed' ? 23 : activeTeams.length
          return `<tr><td><div class="person"><span class="avatar soft">${initials(j.name)}</span><div class="cell-title"><strong>${esc(j.name)}</strong>${c && c.owed.length && e.stage === 'judging' ? `<small style="color:var(--warn-ink)">Owes ${c.owed.length}</small>` : '<small>Up to date</small>'}</div></div></td>
            <td class="hide-sm"><span class="id-cell">PR-••••${j.loginId.slice(-4)}<button aria-label="Copy sign-in ID for ${esc(j.name)}">${ic('copy')}</button></span></td>
            <td class="hide-sm"><div class="progress-cell"><span>${done}/${total}</span><div class="bar-track" style="width:110px"><b style="width:${done / total * 100}%"></b></div></div></td>
            <td>${j.paused ? '<span class="badge warn">Paused</span>' : '<span class="badge ok">Active</span>'}</td>
            ${editable ? `<td class="num"><div class="switcher" style="display:inline-block"><button class="btn btn-ghost btn-icon" data-menu="j${i}" aria-label="Actions for ${esc(j.name)}">${ic('more')}</button>
              <div class="menu menu-right" data-menu-panel="j${i}"><button class="menu-item"><span class="grow"><strong>Rename</strong></span></button><button class="menu-item" data-open="reset">${ic('key')}<span class="grow"><strong>Reset password</strong></span></button>
              <button class="menu-item"><span class="grow"><strong>${j.paused ? 'Resume sign-in' : 'Pause sign-in'}</strong><small>Scores are kept</small></span></button><hr>
              <button class="menu-item danger" ${done ? 'disabled' : ''}><span class="grow"><strong>Remove judge</strong>${done ? '<small>Not possible: has submitted ballots</small>' : ''}</span></button></div></div></td>` : ''}</tr>`
        }).join('')}
      </tbody></table></section></div>`
  }

  function pageCriteria(e) {
    const locked = e.stage !== 'setup'
    return `<div class="page">
      <div class="head"><div><h1>Criteria</h1><p>${D.criteria.length} criteria, each scored 1–5. Each judge gives up to ${D.criteria.length * 5} points per team.</p></div>
        ${e.stage === 'setup' ? `<div class="head-actions"><button class="btn btn-primary">${ic('plus')}Add criterion</button></div>` : ''}</div>
      ${e.stage === 'judging' ? `<div class="note">${ic('lock')}<span class="grow"><strong>Judging is open.</strong> You can fix names and descriptions. Order and scale are locked until judging closes.</span></div>` : ''}
      ${e.stage === 'closed' ? `<div class="note">${ic('lock')}<span class="grow">Read only. This event is closed.</span></div>` : ''}
      <section class="panel">${D.criteria.map(c => `<div class="crit"><span class="crit-n">${pad(c.n)}</span>
        <div><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p></div>
        <div class="scale" aria-label="Scored 1 to 5">${[1, 2, 3, 4, 5].map(v => `<i>${v}</i>`).join('')}</div>
        ${e.stage !== 'closed' ? `<button class="btn btn-ghost">${locked ? 'Edit wording' : 'Edit'}</button>` : '<span></span>'}</div>`).join('')}</section></div>`
  }

  // Product rule (packages/contracts/src/ranking.ts): a team is ranked only when every judge has
  // submitted for it; rank by total, ties share a rank, pitch order breaks display order.
  function standings() {
    const rows = activeTeams.filter(t => t.pitch < D.ON_STAGE).map(t => {
      const scores = t.ballots.map((b, i) => b === 'in' ? 28 + ((t.pitch * 7 + i * 5) % 19) : null)
      const n = scores.filter(x => x !== null).length
      return { name: t.name, project: t.project, pitch: t.pitch, scores, n, total: n === D.judges.length ? scores.reduce((a, c) => a + c, 0) : null }
    })
    const ranked = rows.filter(r => r.total !== null).sort((a, c) => c.total - a.total || a.pitch - c.pitch)
    let rank = 0, prev = null
    ranked.forEach(r => { if (r.total !== prev) rank++; prev = r.total; r.rank = rank })
    return { ranked, waiting: rows.filter(r => r.total === null) }
  }

  function pageResults(e) {
    const final = e.stage === 'closed'
    const js = final ? D.judges.slice(0, 3) : D.judges
    const perJudge = D.criteria.length * 5, max = perJudge * js.length
    let ranked, waiting = []
    if (final) {
      let rank = 0, prev = null
      ranked = D.results.map(r => ({ ...r, pitch: D.teams.find(t => t.name === r.name).pitch })).sort((a, c) => c.total - a.total)
      ranked.forEach(r => { if (r.total !== prev) rank++; prev = r.total; r.rank = rank })
    } else ({ ranked, waiting } = standings())
    const top = ranked.slice(0, 3)
    const avg = r => (r.total / js.length).toFixed(1)
    return `<div class="page">
      <div class="head"><div><h1>${final ? 'Final results' : 'Standings so far'}</h1><p>${final ? `All ${ranked.length * js.length} ballots counted. Ranked by total score; ties share a rank.` : `A team is ranked once all ${js.length} judges have submitted for it. Final results appear when you close judging.`}</p></div>
        ${final ? `<div class="head-actions"><button class="btn btn-secondary">${ic('printer')}Print</button><button class="btn btn-primary">${ic('download')}Export CSV</button></div>` : ''}</div>
      ${final ? '' : `<div class="note warn">${ic('alert')}<span class="grow"><strong>Not final.</strong> ${ranked.length} teams ranked, ${waiting.length} waiting for ballots, ${activeTeams.filter(t => t.pitch >= D.ON_STAGE).length} still to pitch.</span></div>`}
      <div class="podium">${top.map((r, i) => `<div class="place ${r.rank === 1 ? 'first' : ''}"><span class="rank">${['1st', '2nd', '3rd'][r.rank - 1] || r.rank + 'th'}${ranked.filter(x => x.rank === r.rank).length > 1 ? ' · tied' : ''}</span><h2>${esc(r.name)}</h2><span class="proj">${esc(r.project)}</span>
        <div class="score"><span class="display">${r.total}</span><span>/ ${max}</span></div><span class="avg">${avg(r)} average per judge</span></div>`).join('')}</div>
      <section class="panel"><div class="panel-head"><h2>${final ? 'Full standings' : 'Ranked teams'}</h2><p>Per-judge totals out of ${perJudge}</p></div>
        <div style="overflow-x:auto"><table class="table stack"><thead><tr><th>Rank</th><th>Team</th>${js.map(j => `<th class="num hide-sm" title="${esc(j.name)}">${initials(j.name)}</th>`).join('')}<th class="num">Total</th><th class="num hide-sm">Avg / judge</th></tr></thead><tbody>
        ${ranked.map(r => `<tr><td><span class="rank-dot ${r.rank <= 3 ? 'top' : ''}">${r.rank}</span></td><td><div class="cell-title"><strong>${esc(r.name)}</strong><small>Pitch ${pad(r.pitch)}</small></div></td>
          ${r.scores.map(s => `<td class="num hide-sm">${s}</td>`).join('')}<td class="num"><strong>${r.total}</strong></td><td class="num hide-sm">${avg(r)}</td></tr>`).join('')}
        </tbody></table></div></section>
      ${waiting.length ? `<section class="panel"><div class="panel-head"><div><h2>Waiting for ballots</h2><p>Not ranked until every judge submits</p></div></div>
        ${waiting.map(r => `<div class="list-row" style="grid-template-columns:40px minmax(0,1fr) minmax(0,200px) auto"><span class="chip">${pad(r.pitch)}</span><div class="cell-title"><strong>${esc(r.name)}</strong><small>${esc(r.project)}</small></div>
          <div class="bar-track"><b style="width:${r.n / js.length * 100}%"></b></div><span class="badge warn">${js.length - r.n} to go</span></div>`).join('')}</section>` : ''}
    </div>`
  }

  /* ---------- judge pages ---------- */
  function pageDesk() {
    const t = live.onStage, mine = t.ballots[ME]
    const recent = activeTeams.filter(x => x.ballots[ME] === 'in').slice(-3).reverse()
    const upNext = activeTeams.filter(x => x.pitch > D.ON_STAGE).slice(0, 3)
    return `<div class="page">
      <section class="stage" aria-label="On stage">
        <div class="stage-main"><h1 class="display stage-name"><span class="n">${pad(t.pitch)}</span>${esc(t.name)}</h1>
          <p class="stage-status"><span class="on"><i class="pulse"></i>On stage now</span><span class="stage-sub">${esc(t.project)}</span><i class="dot"></i><span>Pitch ${t.pitch} of ${D.teams.length}</span></p></div>
        <div class="stage-side"><span class="label">${mine === 'in' ? 'You scored this pitch' : 'Your ballot for this pitch'}</span>
          <a class="btn btn-live btn-lg" href="#/j/score/${t.id}">Score ${esc(t.name)} ${ic('arrow')}</a>
          <a class="btn btn-on-dark" href="#/j/team/${t.id}">${ic('file')}Read the team brief</a></div>
      </section>
      ${myOwed.length ? `<div class="owe-strip" role="status">${ic('alert')}<div class="grow"><strong>You still owe ${myOwed.length} ballots</strong>${myOwed.map(o => `<a class="owed-team" href="#/j/score/${o.id}">${pad(o.pitch)} ${esc(o.name)} ${ic('arrow')}</a>`).join('')}</div></div>` : ''}
      ${runOfShow('judge')}
      <div class="grid-even">
        <section class="panel"><div class="panel-head"><h2>Up next</h2><a class="link" href="#/j/teams">All teams ${ic('arrow')}</a></div>
          ${upNext.map(x => `<div class="list-row"><span class="chip">${pad(x.pitch)}</span><div class="cell-title"><strong>${esc(x.name)}</strong><small>${esc(x.project)}</small></div><a class="link" href="#/j/team/${x.id}">Brief</a><span></span></div>`).join('')}</section>
        <section class="panel"><div class="panel-head"><h2>Your latest ballots</h2><a class="link" href="#/j/teams?scored">All scored ${ic('arrow')}</a></div>
          ${recent.map(x => `<div class="list-row"><span class="chip">${pad(x.pitch)}</span><div class="cell-title"><strong>${esc(x.name)}</strong><small>Submitted · final</small></div><span class="score-pill">${D.myScores[x.pitch]} <span>/ 50</span></span><span></span></div>`).join('')}</section>
      </div></div>`
  }

  function pageJTeams() {
    return `<div class="page">
      <div class="head"><div><h1>Teams</h1><p>${activeTeams.length} teams in pitch order. Scored ballots are final.</p></div></div>
      <div class="toolbar"><div class="seg" role="group"><button aria-pressed="false">To score <span>${activeTeams.filter(t => t.ballots[ME] !== 'in').length}</span></button><button aria-pressed="false">Scored <span>${activeTeams.filter(t => t.ballots[ME] === 'in').length}</span></button><button aria-pressed="true">All <span>${activeTeams.length}</span></button></div>
        <label class="search">${ic('search')}<input placeholder="Search teams" aria-label="Search teams"></label></div>
      <section class="panel">${activeTeams.map(t => {
        const b = t.ballots[ME], onStage = t.pitch === D.ON_STAGE
        const status = onStage ? '<span class="badge live"><i></i>On stage</span>' : b === 'in' ? `<span class="score-pill">${D.myScores[t.pitch]} <span>/ 50</span></span>` : b === 'owed' ? '<span class="badge warn">Owed</span>' : '<span class="muted" style="font-size:13px">Not pitched yet</span>'
        const action = b === 'in' ? `<a class="btn btn-ghost" href="#/j/team/${t.id}">Brief</a>` : (onStage || b === 'owed') ? `<a class="btn ${onStage ? 'btn-live' : 'btn-primary'}" href="#/j/score/${t.id}">Score</a>` : `<a class="btn btn-ghost" href="#/j/team/${t.id}">Brief</a>`
        return `<div class="list-row" ${onStage ? 'style="background:var(--live-bg)"' : ''}><span class="chip">${pad(t.pitch)}</span><a class="cell-title" href="#/j/team/${t.id}"><strong>${esc(t.name)}</strong><small>${esc(t.project)}</small></a>${status}${action}</div>`
      }).join('')}</section></div>`
  }

  function pageBrief(id) {
    const t = D.teams.find(x => x.id === id) || live.onStage, b = D.brief
    const sec = [['problem', 'Problem', b.problem], ['solution', 'Solution', b.solution], ['customer', 'Customer and buyer', b.customer], ['revenue', 'Revenue model', b.revenue], ['traction', 'Traction', b.traction]]
    return `<div class="page">
      <a class="link" href="#/j/teams" style="color:var(--text-2)">${ic('left')}Teams</a>
      <div class="head"><div><span class="chip" style="margin-bottom:10px">${pad(t.pitch)}</span><h1>${esc(t.name)}</h1><p>${esc(t.project)} · ${esc(t.track)}</p></div>
        <div class="head-actions">${t.ballots[ME] === 'in' ? `<span class="badge ok">${ic('check')}You scored ${D.myScores[t.pitch]} / 50</span>` : `<a class="btn btn-live btn-lg" href="#/j/score/${t.id}">Score this team ${ic('arrow')}</a>`}</div></div>
      <div class="brief-layout">
        <nav class="toc" aria-label="On this page">${sec.map(s => `<a href="#/j/team/${t.id}">${s[1]}</a>`).join('')}<a href="#/j/team/${t.id}">Team</a></nav>
        <article class="prose">${sec.map(s => `<section><h2>${s[1]}</h2><p>${esc(s[2])}</p></section>`).join('')}</article>
        <aside class="panel"><div class="panel-head"><h2>Team</h2><span class="muted" style="font-size:13px">${b.members.length} members</span></div>
          ${b.members.map(m => `<div class="list-row" style="grid-template-columns:34px minmax(0,1fr)"><span class="avatar soft">${initials(m[0])}</span><div class="cell-title"><strong>${esc(m[0])}</strong><small>${esc(m[1])}</small></div></div>`).join('')}</aside>
      </div></div>`
  }

  const scoreState = {}
  function pageScore(id) {
    const t = D.teams.find(x => x.id === id) || live.onStage
    const s = scoreState[id] || (scoreState[id] = { v: {}, cur: 1 })
    const set = Object.keys(s.v).length, total = Object.values(s.v).reduce((a, b) => a + b, 0)
    const done = set === D.criteria.length
    return `<div class="page">
      <div class="score-layout">
        <aside class="score-side">
          <a class="link" href="#/j/desk" style="color:var(--text-2)">${ic('left')}Desk</a>
          ${t.pitch === D.ON_STAGE ? '<span class="on-light"><i class="pulse"></i>On stage · pitch ' + pad(t.pitch) + '</span>' : '<span class="muted" style="font-size:13px;font-weight:600">Pitch ' + pad(t.pitch) + '</span>'}
          <h1>${esc(t.name)}</h1><p class="muted">${esc(t.project)}</p>
          <div class="total"><span class="display" data-total>${total}</span><span>/ ${D.criteria.length * 5}</span></div>
          <p class="muted" style="font-size:14px" data-count>${set} of ${D.criteria.length} criteria scored</p>
          <div class="mini-grid">${D.criteria.map(c => `<button data-jump="${c.n}" class="${s.v[c.n] ? 'set' : ''} ${s.cur === c.n ? 'cur' : ''}" aria-label="Criterion ${c.n}${s.v[c.n] ? ', scored ' + s.v[c.n] : ''}">${s.v[c.n] || c.n}</button>`).join('')}</div>
          <button class="btn btn-primary btn-lg" data-open="review" ${done ? '' : 'disabled'} style="width:100%">${done ? 'Review and submit' : `Submit ballot · ${D.criteria.length - set} left`}</button>
          <p class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center">${ic('lock')}Saved on this device until you submit. Submitted ballots are final.</p>
        </aside>
        <section class="panel" aria-label="Scorecard">
          <div class="rubric-head"><h2>RIXON 27 scorecard</h2><div class="keys"><span><b>1</b> Poor</span><span><b>2</b> Below average</span><span><b>3</b> Average</span><span><b>4</b> Good</span><span><b>5</b> Excellent</span></div></div>
          ${D.criteria.map(c => `<div class="crow ${s.cur === c.n ? 'cur' : ''}" data-crit="${c.n}"><span class="n">${c.n}</span><div><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p></div>
            <div class="pick" role="radiogroup" aria-label="${esc(c.name)}">${[1, 2, 3, 4, 5].map(v => `<button role="radio" data-score="${c.n}:${v}" aria-pressed="${s.v[c.n] === v}" aria-checked="${s.v[c.n] === v}">${v}</button>`).join('')}</div></div>`).join('')}
          <div class="panel-body" style="padding-top:12px;font-size:12px;color:var(--text-3);border-top:1px solid var(--line)">Keys <b style="color:var(--text)">1–5</b> score the highlighted criterion and move on.</div>
        </section>
      </div>
      <div class="score-dock"><span class="t"><strong>${total}<span style="font-size:15px;color:var(--text-3)"> / ${D.criteria.length * 5}</span></strong><small>${set} of ${D.criteria.length} scored</small></span>
        <button class="btn btn-primary btn-lg" data-open="review" ${done ? '' : 'disabled'}>${done ? 'Review and submit' : `${D.criteria.length - set} left to score`}</button></div></div>`
  }

  function pageBoard() {
    const { ranked, waiting } = standings(), max = D.criteria.length * 5 * D.judges.length
    return `<div class="page">
      <div class="head"><div><h1>Leaderboard</h1><p>Teams appear once every judge has submitted for them. Not final until judging closes.</p></div></div>
      <section class="panel">${ranked.map(r => `<div class="list-row" style="grid-template-columns:36px minmax(0,1.2fr) minmax(0,1fr) 90px"><span class="rank-dot ${r.rank <= 3 ? 'top' : ''}">${r.rank}</span>
        <div class="cell-title"><strong>${esc(r.name)}</strong><small>Pitch ${pad(r.pitch)}</small></div>
        <div class="bar-track" style="height:8px"><b style="width:${r.total / max * 100}%"></b></div><span class="score-pill" style="text-align:right">${r.total} <span>/ ${max}</span></span></div>`).join('')}</section>
      <section class="panel"><div class="panel-head"><div><h2>Waiting for ballots</h2><p>${waiting.length} teams pitched but not every judge has submitted</p></div></div>
        ${waiting.map(r => `<div class="list-row"><span class="chip">${pad(r.pitch)}</span><div class="cell-title"><strong>${esc(r.name)}</strong><small>${r.n} of ${D.judges.length} ballots in</small></div>${r.scores[ME] === null ? `<a class="btn btn-primary" href="#/j/score/t${r.pitch}">Score</a>` : '<span class="muted" style="font-size:13px">You scored</span>'}<span></span></div>`).join('')}</section></div>`
  }

  function pageSignin() {
    return `<main class="signin">
      <section class="signin-art"><span class="brand"><span class="mark"><i></i><i></i><i></i></span>PitchRank</span>
        <div><h1 class="display">Every pitch, scored fairly.</h1><p>Judges score each team on the event's criteria. Organizers run the stage and see every ballot arrive.</p></div>
        <span style="color:var(--ink-300);font-size:13px">RIXON 27 is judging now</span></section>
      <section class="signin-form"><form onsubmit="return false">
        <div><h2>Sign in</h2><p class="muted" style="margin-top:4px">Judges use the sign-in ID from the organizer. Organizers use their email.</p></div>
        <div class="field"><label for="u">Judge ID or email</label><input id="u" class="input" placeholder="PR-XXXXXXXXXXXX or you@example.org" autocomplete="username"></div>
        <div class="field"><label for="p">Password</label><input id="p" class="input" type="password" autocomplete="current-password"></div>
        <a class="btn btn-primary btn-lg" href="#/j/desk">Sign in</a>
        <p class="muted" style="font-size:13px">Lost your password? Ask the organizer to reset it.</p>
      </form></section></main>`
  }

  /* ---------- skeletons: one per page, shaped like the page ---------- */
  const b = (w, h = 14, cls = '', r) => `<span class="sk ${cls}" style="width:${typeof w === 'number' ? w + 'px' : w};height:${h}px${r ? ';border-radius:' + r + 'px' : ''}"></span>`
  const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const W = ['62%', '48%', '71%', '55%', '66%', '44%', '58%', '69%', '52%', '60%']
  const headSk = (actions = 1) => `<div class="head"><div class="sk-stack">${b(220, 32, '', 8)}${b(340)}</div><div class="head-actions">${rows(Number(actions), i => b(i ? 130 : 120, 40, '', 10))}</div></div>`
  const stageSk = () => `<div class="stage" style="min-height:196px"><div class="stage-main">${b(180, 13, 'dark')}${b('55%', 52, 'dark', 8)}${b('40%', 16, 'dark')}</div><div class="stage-side">${b(80, 12, 'dark')}${b(160, 24, 'dark')}${b('100%', 48, 'dark', 10)}</div></div>`
  const rosSk = () => `<div class="ros"><div class="ros-head">${b(120, 18)}${b(200, 13)}</div><div class="ros-track">${rows(D.teams.length, () => b('100%', 54, '', 8))}</div></div>`
  const tableSk = (n, cols) => `<div class="sk-panel">${rows(n, i => `<div class="sk-row">${cols(i)}</div>`)}</div>`
  const SK = {
    events: () => `<div class="page">${headSk()}<div class="current-card" style="min-height:206px"><div class="sk-stack">${b(200, 22, 'dark', 999)}${b(260, 44, 'dark', 8)}${b(220, 14, 'dark')}<div style="display:flex;gap:32px;margin-top:18px">${rows(4, () => `<div class="sk-stack">${b(50, 11, 'dark')}${b(60, 24, 'dark')}</div>`)}</div></div>${b(210, 48, 'dark', 10)}</div>
      ${tableSk(4, i => `<div class="sk-stack sk-grow">${b(W[i], 16)}${b('30%', 12)}</div>${b(78, 24, '', 999)}${b(40, 14)}${b(40, 14)}${b(120, 14)}`)}</div>`,
    setup: () => `<div class="page">${headSk(false)}<div class="grid-2">${tableSk(5, i => `${b(34, 30, '', 6)}<div class="sk-stack sk-grow">${b(W[i], 17)}${b('80%', 13)}</div>${b(130, 40, '', 10)}`)}<div class="sk-panel" style="padding:20px;display:grid;gap:12px">${b(80, 12)}${b(90, 44, '', 8)}<div class="pips">${rows(5, () => b('100%', 8, '', 4))}</div>${rows(4, () => `<div style="display:flex;justify-content:space-between">${b(110)}${b(90)}</div>`)}</div></div></div>`,
    control: () => `<div class="page">${stageSk()}${rosSk()}<div class="grid-2">${tableSk(5, i => `${b(30, 30, '', 8)}<div class="sk-stack" style="width:170px">${b(W[i], 15)}${b('50%', 12)}</div><div class="sk-grow" style="display:flex;gap:4px">${rows(1 + i % 3, () => b(86, 24, '', 6))}</div>`)}
      <div class="sk-panel" style="padding:20px;display:grid;gap:14px">${b(70, 12)}${b(140, 48, '', 8)}${b('100%', 10, '', 999)}${rows(3, () => `<div style="display:flex;justify-content:space-between">${b(150, 13)}${b(30, 13)}</div>`)}${b('100%', 48, '', 10)}</div></div>
      <div class="sk-panel"><div class="sk-row">${b(130, 18)}<span class="sk-grow"></span>${b(200, 40, '', 12)}</div>${rows(7, i => `<div class="sk-row">${b(32, 26, '', 6)}${b(120, 15)}<div class="sk-grow" style="display:flex;justify-content:space-around">${rows(D.judges.length, () => b(24, 24, '', 6))}</div>${b(30, 14)}</div>`)}</div></div>`,
    teams: () => `<div class="page">${headSk(2)}<div class="toolbar">${b(250, 40, '', 12)}${b(280, 40, '', 10)}</div>${tableSk(9, i => `${b(32, 26, '', 6)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b('45%', 12)}</div>${b(80, 14)}${b(20, 14)}${b(120, 10, '', 999)}${b(62, 24, '', 999)}${b(28, 28, '', 8)}`)}</div>`,
    judges: () => `<div class="page">${headSk()}${tableSk(8, i => `${b(30, 30, '', 8)}<div class="sk-stack" style="width:200px">${b(W[i], 15)}${b(60, 12)}</div>${b(150, 32, '', 8)}<span class="sk-grow"></span>${b(150, 10, '', 999)}${b(62, 24, '', 999)}${b(28, 28, '', 8)}`)}</div>`,
    criteria: () => `<div class="page">${headSk(false)}${tableSk(10, i => `${b(30, 22, '', 6)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b('70%', 12)}</div><div style="display:flex;gap:3px">${rows(5, () => b(20, 20, '', 5))}</div>${b(90, 32, '', 10)}`)}</div>`,
    results: () => `<div class="page">${headSk(2)}<div class="podium">${rows(3, i => `<div class="place ${i ? '' : 'first'}" style="min-height:176px">${b(40, 12, i ? '' : 'dark')}${b('70%', 26, i ? '' : 'dark', 6)}${b('85%', 12, i ? '' : 'dark')}<div style="margin-top:14px">${b(130, 44, i ? '' : 'dark', 8)}</div></div>`)}</div>${tableSk(8, i => `${b(28, 28, '', 999)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b(70, 12)}</div>${rows(3, () => b(28, 14))}${b(40, 16)}${b(40, 16)}`)}</div>`,
    desk: () => `<div class="page">${stageSk()}${b('100%', 56, '', 12)}${rosSk()}<div class="grid-even">${tableSk(3, i => `${b(32, 26, '', 6)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b('60%', 12)}</div>${b(40, 14)}`)}${tableSk(3, i => `${b(32, 26, '', 6)}<div class="sk-stack sk-grow">${b(W[i + 3], 16)}${b('40%', 12)}</div>${b(60, 18)}`)}</div></div>`,
    jteams: () => `<div class="page">${headSk(false)}<div class="toolbar">${b(280, 40, '', 12)}${b(260, 40, '', 10)}</div>${tableSk(9, i => `${b(32, 26, '', 6)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b('50%', 12)}</div>${b(70, 20)}${b(72, 40, '', 10)}`)}</div>`,
    brief: () => `<div class="page">${b(70, 14)}<div class="head"><div class="sk-stack">${b(34, 26, '', 6)}${b(260, 36, '', 8)}${b(300, 14)}</div>${b(190, 48, '', 10)}</div><div class="brief-layout"><div class="toc sk-stack">${rows(6, i => b(100 + (i * 17) % 50, 14))}</div><div class="sk-stack" style="gap:26px">${rows(4, i => `<div class="sk-stack">${b(160, 22, '', 6)}${b('100%')}${b('96%')}${b(W[i])}</div>`)}</div>${tableSk(3, i => `${b(30, 30, '', 8)}<div class="sk-stack sk-grow">${b(W[i + 2], 15)}${b('80%', 12)}</div>`)}</div></div>`,
    score: () => `<div class="page"><div class="score-layout"><div class="sk-stack" style="gap:14px">${b(60, 14)}${b(150, 13)}${b(220, 36, '', 8)}${b('70%', 14)}${b(120, 64, '', 8)}${b(150, 14)}<div class="mini-grid">${rows(10, () => b('100%', 38, '', 8))}</div>${b('100%', 48, '', 10)}</div>
      <div class="sk-panel"><div class="sk-row" style="justify-content:space-between">${b(180, 18)}${b(320, 12)}</div>${rows(8, i => `<div class="sk-row">${b(14, 14)}<div class="sk-stack sk-grow">${b(W[i], 16)}${b('60%', 12)}</div><div style="display:flex;gap:6px">${rows(5, () => b(46, 46, '', 10))}</div></div>`)}</div></div></div>`,
    board: () => `<div class="page">${headSk(false)}${tableSk(10, i => `${b(28, 28, '', 999)}<div class="sk-stack" style="width:220px">${b(W[i], 16)}${b(60, 12)}</div><span class="sk-grow">${b('100%', 8, '', 999)}</span>${b(40, 18)}`)}</div>`,
  }

  /* ---------- router ---------- */
  let hold = false, slow = false, offline = false, loadToken = 0
  const seen = new Set()
  function parse() {
    const h = location.hash.replace(/^#\/?/, '') || 'events'
    const [a, b2, c] = h.split('?')[0].split('/')
    if (a === 'signin') return { kind: 'signin' }
    if (a === 'events') return { kind: 'org', key: 'events', page: pageEvents }
    if (a === 'e') {
      const e = eventById(b2) || D.events[0]
      const valid = sectionsFor(e).map(s => s[0])
      const section = valid.includes(c) ? c : valid[0]
      const map = { setup: pageSetup, control: pageControl, teams: pageTeams, judges: pageJudges, criteria: pageCriteria, results: pageResults }
      return { kind: 'org', e, section, key: section, page: () => map[section](e) }
    }
    if (a === 'j') {
      const map = { desk: ['desk', pageDesk], teams: ['jteams', pageJTeams], team: ['brief', () => pageBrief(c)], score: ['score', () => pageScore(c)], board: ['board', pageBoard] }
      const [key, page] = map[b2] || map.desk
      const section = b2 === 'team' || b2 === 'score' ? (b2 === 'score' ? 'desk' : 'teams') : b2 || 'desk'
      return { kind: 'judge', key, page, section }
    }
    return { kind: 'org', key: 'events', page: pageEvents }
  }

  let lastShell = ''
  function render() {
    const r = parse()
    const app = $('#app')
    if (r.kind === 'signin') { app.innerHTML = pageSignin(); lastShell = ''; return }
    const shell = r.kind === 'org' ? orgBar(r.e, r.section) : judgeBar(r.section)
    // The shell is re-rendered only when it changes; the content swaps under it.
    if (shell !== lastShell) {
      app.innerHTML = shell + '<main id="content" tabindex="-1"></main>'
      lastShell = shell
    }
    const content = $('#content')
    content.dataset.page = r.key
    document.querySelectorAll('.fresh').forEach(f => { f.classList.toggle('stale', offline); f.innerHTML = offline ? '<i></i>Reconnecting · last update 40 s ago' : '<i></i>Live · updated just now' })
    if (hold) { content.innerHTML = SK[r.key](); content.setAttribute('aria-busy', 'true'); return }
    // Slow network demo: the skeleton appears only if data takes longer than 200 ms,
    // then the page fades in. Refetches never show a skeleton.
    const first = !seen.has(location.hash)
    seen.add(location.hash)
    if (slow && first) {
      const token = ++loadToken
      const skel = setTimeout(() => { if (token === loadToken) { content.innerHTML = SK[r.key](); content.setAttribute('aria-busy', 'true') } }, 200)
      setTimeout(() => { if (token !== loadToken) return; clearTimeout(skel); content.removeAttribute('aria-busy'); content.innerHTML = r.page() }, 1100)
      return
    }
    content.removeAttribute('aria-busy')
    content.innerHTML = r.page()
    if (offline && (r.key === 'control' || r.key === 'desk')) content.querySelector('.page').insertAdjacentHTML('afterbegin', `<div class="offline" role="status">${ic('alert')}<span><strong>Connection lost.</strong> Showing data from 40 seconds ago. PitchRank keeps retrying; ${r.key === 'desk' ? 'scores you enter stay on this device.' : 'stage controls are paused until it reconnects.'}</span></div>`)
  }

  /* ---------- interactions ---------- */
  function closeMenus(except) {
    document.querySelectorAll('[data-menu-panel].open').forEach(m => { if (m !== except) { m.classList.remove('open'); const t = document.querySelector(`[data-menu="${m.dataset.menuPanel}"]`); if (t) t.setAttribute('aria-expanded', 'false') } })
  }
  function openOverlay(html, kind = 'modal') {
    $('#overlay').innerHTML = `<div class="scrim open" data-close></div><div class="${kind} open" role="dialog" aria-modal="true">${html}</div>`
    const f = $('#overlay [autofocus]') || $('#overlay .' + kind + ' button, #overlay .' + kind + ' input'); if (f) f.focus()
  }
  function closeOverlay() { $('#overlay').innerHTML = '' }
  function toast(text) {
    const old = $('.toast'); if (old) old.remove()
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status')
    t.innerHTML = ic('ok') + esc(text); document.body.appendChild(t)
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 160) }, 2200)
  }
  let stageAt = D.ON_STAGE
  function handoff() {
    stageAt = Math.min(stageAt + 1, D.teams.length)
    const cur = D.teams[stageAt - 1], nxt = D.teams.find(t => t.pitch > stageAt && t.active)
    const main = $('.stage-main'), side = $('.stage-side')
    main.querySelector('.stage-name').innerHTML = `<span class="n">${pad(cur.pitch)}</span>${esc(cur.name)}`
    main.querySelector('.stage-sub').textContent = cur.project
    main.querySelector('.stage-status span:last-child').textContent = `Pitch ${cur.pitch} of ${D.teams.length}`
    if (nxt) { side.querySelector('.next-team').innerHTML = `<span class="chip">${pad(nxt.pitch)}</span>${esc(nxt.name)}`; side.querySelector('[data-act="next"]').innerHTML = `Bring ${esc(nxt.name)} on stage ${ic('arrow')}` }
    ;[main, side.querySelector('.next-team')].forEach(el => { el.classList.remove('stage-swap'); void el.offsetWidth; el.classList.add('stage-swap') })
    toast(cur.name + ' is on stage')
  }

  const dialogs = {
    'new-event': () => `<div class="modal-body"><h2>New event</h2><p>It starts in Setup. You can add teams, judges and criteria before making it current.</p>
      <div class="field"><label for="en">Event name</label><input id="en" class="input" placeholder="RIXON 28" autofocus></div>
      <div class="field"><label for="ee">Edition or track <span class="muted">(optional)</span></label><input id="ee" class="input" placeholder="Software entry"></div>
      <div class="field"><label for="ec">Criteria</label><select id="ec" class="input"><option>Copy from RIXON 27 (10 criteria)</option><option>Start with no criteria</option></select></div></div>
      <div class="modal-foot"><button class="btn btn-secondary" data-close>Cancel</button><a class="btn btn-primary" href="#/e/health/setup" data-close>Create event</a></div>`,
    'add-judge': () => `<div class="modal-body"><h2>Add judge</h2><p>PitchRank creates a sign-in ID. You set the password and share both privately.</p>
      <div class="field"><label for="jn">Name</label><input id="jn" class="input" value="Pilar Santos" autofocus></div>
      <div class="field"><label for="jp">Password</label><input id="jp" class="input" value="Rixon-27-river"><small>At least 10 characters.</small></div></div>
      <div class="modal-foot"><button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-open="judge-created">Add judge</button></div>`,
    'judge-created': () => `<div class="modal-body"><span class="badge ok" style="justify-self:start">${ic('check')}Judge added</span><h2>Share these with Pilar Santos</h2><p>This is the only time the password is shown. You can reset it later.</p>
      <div class="cred"><div><span class="muted" style="font-size:12px;font-weight:600">Sign-in ID</span><code>PR-8D41C07A5DE8</code></div><div><span class="muted" style="font-size:12px;font-weight:600">Password</span><code>Rixon-27-river</code></div></div>
      <button class="btn btn-secondary">${ic('copy')}Copy both</button></div><div class="modal-foot"><button class="btn btn-primary" data-close>Done</button></div>`,
    'reset': () => `<div class="modal-body"><h2>Reset password</h2><p>The judge's ID stays the same. Their current sign-in ends.</p><div class="field"><label for="rp">New password</label><input id="rp" class="input" autofocus></div></div>
      <div class="modal-foot"><button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-close>Reset password</button></div>`,
    'jump': () => `<div class="modal-body"><h2>Put a team on stage</h2><label class="search">${ic('search')}<input placeholder="Search pitch or team" autofocus></label>
      <div style="max-height:320px;overflow:auto;margin-inline:-6px">${activeTeams.map(t => `<button class="menu-item" data-close><span class="chip">${pad(t.pitch)}</span><span class="grow"><strong>${esc(t.name)}</strong><small>${t.ballots.filter(x => x === 'in').length}/${D.judges.length} ballots</small></span>${t.pitch === D.ON_STAGE ? '<span class="badge live"><i></i>On stage</span>' : ''}</button>`).join('')}</div></div>`,
    'import': () => `<div class="modal-body"><h2>Import teams from CSV</h2><p>Columns: name, project, pitchOrder. Optional: description, teamLead, organization, members.</p>
      <div style="border:1.5px dashed var(--line-strong);border-radius:12px;padding:28px;text-align:center;display:grid;gap:8px;justify-items:center">${ic('upload')}<strong>Drop a CSV file here</strong><span class="muted" style="font-size:13px">or choose a file. You will see a preview before anything changes.</span><button class="btn btn-secondary">Choose file</button></div></div>
      <div class="modal-foot"><button class="btn btn-secondary" data-close>Cancel</button><button class="btn" disabled>Preview import</button></div>`,
    'add-team': () => teamDrawer(null),
    'review': () => {
      const id = location.hash.split('/').pop(), s = scoreState[id], t = D.teams.find(x => x.id === id) || live.onStage
      const total = Object.values(s.v).reduce((a, c) => a + c, 0)
      return `<div class="modal-body"><h2>Submit ${esc(t.name)}?</h2><p>Submitted ballots are final. You cannot change them afterwards.</p>
        <div class="cred">${D.criteria.map(c => `<div style="font-size:13px"><span class="muted">${c.n}. ${esc(c.name)}</span><strong>${s.v[c.n]}</strong></div>`).join('')}<div style="border-top:1px solid var(--line);padding-top:8px"><strong>Total</strong><strong>${total} / 50</strong></div></div></div>
        <div class="modal-foot"><button class="btn btn-secondary" data-close>Keep editing</button><a class="btn btn-primary" href="#/j/desk" data-submit>Submit ballot</a></div>`
    },
  }

  function teamDrawer(id) {
    const t = D.teams.find(x => x.id === id)
    if (!t) return `<div class="drawer-head"><div><h2>Add team</h2><p>It joins the end of the pitch order.</p></div><button class="btn btn-ghost btn-icon" data-close aria-label="Close">${ic('x')}</button></div>
      <div class="drawer-body"><div class="field"><label>Team name</label><input class="input" autofocus></div><div class="field"><label>Project</label><input class="input"></div>
      <div class="field"><label>Entry ID</label><input class="input" placeholder="RX-160"></div><div class="field"><label>Track</label><input class="input"></div></div>
      <div class="drawer-foot"><button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-close>Add team</button></div>`
    return `<div class="drawer-head"><div><span class="chip" style="margin-bottom:8px">${pad(t.pitch)}</span><h2>${esc(t.name)}</h2><p>${t.entry} · ${esc(t.track)}</p></div><button class="btn btn-ghost btn-icon" data-close aria-label="Close">${ic('x')}</button></div>
      <div class="drawer-body">
        <div class="field"><label>Project</label><input class="input" value="${esc(t.project)}"></div>
        <div class="field"><label>Pitch order</label><input class="input" value="${t.pitch}" style="width:100px"></div>
        <dl class="dl"><div><dt>Lead</dt><dd>${esc(t.lead)} · lead@example.org</dd></div><div><dt>Team size</dt><dd>${t.size} members</dd></div><div><dt>Business model</dt><dd>${esc(D.brief.revenue)}</dd></div></dl>
        <div><div style="font-size:13px;font-weight:620;margin-bottom:8px">Members</div>${D.brief.members.slice(0, t.size).map(m => `<div class="list-row" style="grid-template-columns:34px minmax(0,1fr) auto;padding-inline:0"><span class="avatar soft">${initials(m[0])}</span><div class="cell-title"><strong>${esc(m[0])}</strong><small>SAP ${m[2]}</small></div><button class="btn btn-ghost">Edit</button></div>`).join('')}</div>
      </div>
      <div class="drawer-foot"><button class="btn btn-ghost" style="margin-right:auto">${t.active ? 'Deactivate' : 'Activate'}</button><button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-close>Save</button></div>`
  }

  document.addEventListener('click', ev => {
    const m = ev.target.closest('[data-menu]')
    if (m) { const p = document.querySelector(`[data-menu-panel="${m.dataset.menu}"]`); const open = !p.classList.contains('open'); closeMenus(); p.classList.toggle('open', open); m.setAttribute('aria-expanded', String(open)); ev.stopPropagation(); return }
    if (!ev.target.closest('.menu')) closeMenus()
    const o = ev.target.closest('[data-open]')
    if (o) { ev.preventDefault(); const k = o.dataset.open; openOverlay(dialogs[k](), k === 'add-team' ? 'drawer' : 'modal'); return }
    const dr = ev.target.closest('[data-drawer]')
    if (dr && !ev.target.closest('button')) { openOverlay(teamDrawer(dr.dataset.drawer), 'drawer'); return }
    if (ev.target.closest('[data-act="next"]')) { handoff(); return }
    const cp = ev.target.closest('.id-cell button, .cred + .btn')
    if (cp) { toast('Copied'); return }
    const sub = ev.target.closest('[data-submit]')
    if (sub) { closeOverlay(); toast('Ballot submitted'); return }
    if (ev.target.closest('[data-close]')) { closeOverlay() }
    const row = ev.target.closest('tr[data-href]')
    if (row) { location.hash = row.dataset.href; return }
    const sc = ev.target.closest('[data-score]')
    if (sc) { const id = location.hash.split('/').pop(); const [c, v] = sc.dataset.score.split(':').map(Number); const s = scoreState[id]; s.v[c] = v; s.cur = Math.min(c + 1, D.criteria.length); render(); return }
    const jp = ev.target.closest('[data-jump]')
    if (jp) { const id = location.hash.split('/').pop(); scoreState[id].cur = Number(jp.dataset.jump); render() }
  })
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { closeOverlay(); closeMenus() }
    if (/^[1-5]$/.test(ev.key) && location.hash.startsWith('#/j/score/') && !$('#overlay').innerHTML && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      const id = location.hash.split('/').pop(), s = scoreState[id]; s.v[s.cur] = Number(ev.key); s.cur = Math.min(s.cur + 1, D.criteria.length); render()
    }
  })

  /* ---------- prototype bar ---------- */
  const screens = [
    ['Organizer', [['#/events', 'Events'], ['#/e/health/setup', 'Setup checklist (Health-Tech Sprint)'], ['#/e/health/judges', 'Judges, empty (Health-Tech Sprint)'], ['#/e/rixon27/control', 'Control room (RIXON 27, live)'], ['#/e/rixon27/teams', 'Teams (RIXON 27)'], ['#/e/rixon27/judges', 'Judges (RIXON 27)'], ['#/e/rixon27/criteria', 'Criteria (judging, locked)'], ['#/e/rixon27/results', 'Standings so far (RIXON 27)'], ['#/e/rixon26/results', 'Final results (RIXON 26)']]],
    ['Judge', [['#/j/desk', 'Judge desk'], ['#/j/teams', 'Judge teams'], ['#/j/team/t13', 'Team brief'], ['#/j/score/t13', 'Scorecard'], ['#/j/board', 'Leaderboard']]],
    ['Other', [['#/signin', 'Sign in']]],
  ]
  const bar = document.createElement('div')
  bar.className = 'proto'
  bar.innerHTML = `<span style="padding:0 6px">r5 prototype</span><select aria-label="Screen">${screens.map(([g, list]) => `<optgroup label="${g}">${list.map(([h, l]) => `<option value="${h}">${l}</option>`).join('')}</optgroup>`).join('')}</select>
    <label><input type="checkbox" data-proto="slow">Slow network</label><label><input type="checkbox" data-proto="offline">Offline</label><button data-proto="load">Show loading</button>`
  document.body.appendChild(bar)
  const sel = bar.querySelector('select')
  bar.querySelector('[data-proto="offline"]').addEventListener('change', e => { offline = e.target.checked; lastShell = ''; render() })
  bar.querySelector('[data-proto="slow"]').addEventListener('change', e => { slow = e.target.checked; seen.clear() })
  sel.addEventListener('change', () => { location.hash = sel.value })
  bar.querySelector('[data-proto="load"]').addEventListener('click', e => { hold = !hold; e.target.textContent = hold ? 'Show content' : 'Show loading'; render() })
  if (new URLSearchParams(location.search).has('loading')) { hold = true; bar.querySelector('[data-proto="load"]').textContent = 'Show content' }

  window.addEventListener('hashchange', () => { closeOverlay(); render(); sel.value = location.hash.split('?')[0]; window.scrollTo(0, 0) })
  render(); sel.value = location.hash || '#/events'
})()
