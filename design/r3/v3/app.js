// Design-review renderer. Every screen is drawn from data.js so all states stay consistent.
(() => {
  const { rubric, scale, teams, judges, live, standings, submitted, submittedAt, sum, ballot, final, max } = window.PR
  const $ = selector => document.querySelector(selector)
  const pad = n => String(n).padStart(2, '0')
  const time = date => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const team = pitch => teams[pitch - 1]
  const viewer = judges[0]
  const mine = submitted.j1

  const icons = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  }
  const icon = (name, size = 18) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`

  const judgeNav = [['desk', 'Desk'], ['teams', 'Teams'], ['board', 'Leaderboard']]
  const organizerNav = [['control', 'Control room'], ['roster', 'Teams'], ['panel', 'Judges'], ['criteria', 'Criteria'], ['results', 'Results']]

  function shell(route, body, role = 'judge', status = 'open', opts = {}) {
    const nav = role === 'judge' ? judgeNav : organizerNav
    const navRoute = { score: 'desk', team: 'teams', archive: 'results' }[route] ?? route
    const ev = opts.event ?? { name: live.event, edition: live.edition }
    const person = role === 'judge' ? `<span class="who"><b>${viewer.name}</b><small>Judge ${viewer.seat}</small></span>` : '<span class="who"><b>Organizer</b><small>Admin</small></span>'
    return `<header class="bar">
      <a class="brand" href="#${nav[0][0]}"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>PitchRank</a>
      ${role === 'judge' ? `<span class="event">${ev.name}<small>${ev.edition}</small></span>` : `<a class="event event-switch" href="#events" aria-label="Switch event, current: ${ev.name}">${ev.name}<small>${ev.edition}</small><svg class="i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>`}
      ${opts.nav === false ? '' : `<nav class="tabs" aria-label="${role === 'judge' ? 'Judge' : 'Organizer'} workspace">${nav.map(([key, label]) =>
        `<a href="#${key}" ${navRoute === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`}
      ${status === 'open' ? '<span class="state"><span class="onair" aria-hidden="true"></span>Judging open</span>' : status === 'setup' ? '<span class="state state-setup">Setup</span>' : '<span class="state state-closed">Judging closed</span>'}
      ${person}
    </header>
    ${opts.banner ?? ''}<main id="content" class="page page-${route}">${body}</main>`
  }

  function clock(since, { dark } = {}) {
    const seconds = Math.floor((Date.now() - since.getTime()) / 1000)
    const fill = Math.min(seconds / 480, 1) * 100
    return `<div class="clock ${dark ? 'clock-dark' : ''}" data-since="${since.getTime()}">
      <div class="clock-read">${icon('clock', 16)}<span class="clock-time">${Math.floor(seconds / 60)}:${pad(seconds % 60)}</span><small>on stage</small></div>
      <div class="clock-track" aria-hidden="true"><span class="clock-zone"></span><span class="clock-fill" style="width:${fill}%"></span></div>
      <div class="clock-scale" aria-hidden="true"><span>0</span><span>5</span><span>7</span><span>8 min</span></div>
    </div>`
  }

  // ---------- Sign in
  function signIn(params) {
    const error = params.get('state') === 'error'
    return `<main class="signin">
      <section class="signin-stage">
        <a class="brand" href="#signin"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>PitchRank</a>
        <div><h1>RIXON 26</h1><p>Software entry · Judging desk</p></div>
        <ol class="signin-run" aria-hidden="true">${teams.slice(0, 14).map(t => `<li>${pad(t.pitch)}</li>`).join('')}</ol>
      </section>
      <section class="signin-form">
        <form>
          <h2>Sign in</h2>
          <p class="muted">Judges use the ID from the organizer. Organizers use their email.</p>
          <label class="field">Judge ID or email<input value="${error ? 'PR-7C41A09E2B3' : ''}" placeholder="PR-7C41A09E2B3D" autocomplete="username" ${error ? 'aria-invalid="true"' : ''}></label>
          <label class="field">Password<span class="input-row"><input type="password" value="${error ? 'xxxxxxxxxxxx' : ''}" autocomplete="current-password"><button type="button" class="ghost-icon" aria-label="Show password">${icon('eye')}</button></span></label>
          ${error ? `<p class="form-error" role="alert">${icon('alert', 16)}<span>That ID and password don’t match. A judge ID is <b>PR-</b> followed by 12 letters and numbers.</span></p>` : ''}
          <button class="btn btn-primary btn-wide" type="button" onclick="location.hash='desk'">Sign in</button>
          <p class="hint">Lost your ID? Ask the organizer at the front desk.</p>
        </form>
      </section>
    </main>`
  }

  // ---------- Judge desk
  function desk(params) {
    const clear = params.get('state') === 'clear'
    const current = team(live.onStage)
    const done = mine.length
    const owed = teams.filter(t => t.pitch < live.onStage && !mine.includes(t.pitch))
    const scoredCurrent = mine.includes(current.pitch)
    const stage = clear ? `<section class="stage stage-clear" aria-labelledby="stage-title">
        <div><h1 id="stage-title">Stage is clear</h1><p>The organizer will bring up the next team. Pitch ${pad(live.onStage)} is next in the run of show.</p></div>
        <a class="btn btn-light" href="#teams">Browse teams</a>
      </section>` : `<section class="stage" aria-labelledby="stage-title">
        <div class="stage-id">
          <p class="stage-cue"><span class="onair" aria-hidden="true"></span>On stage · Pitch ${pad(current.pitch)} of ${teams.length}</p>
          <h1 id="stage-title">${current.name}</h1>
          <p class="stage-project">${current.project}</p>
        </div>
        
        <div class="stage-act">
          <a class="btn btn-live" href="#score">${scoredCurrent ? 'View your scores' : 'Score this pitch'} ${icon('arrow')}</a>
          <a class="btn btn-ondark" href="#team">Team brief</a>
        </div>
      </section>`

    const run = `<section class="run" aria-labelledby="run-title">
      <div class="section-head"><h2 id="run-title">Run of show</h2><p class="muted">${done} of ${teams.length} scored by you</p></div>
      <ol class="run-strip">${teams.map(t => {
        const state = t.pitch === live.onStage && !clear ? 'now' : mine.includes(t.pitch) ? 'done' : t.pitch < live.onStage ? 'owed' : 'later'
        const label = { now: 'on stage', done: 'scored', owed: 'not scored', later: 'upcoming' }[state]
        return `<li class="run-${state}"><a href="#${state === 'later' ? 'team' : 'score'}" aria-label="Pitch ${t.pitch}, ${t.name}, ${label}">
          <span class="run-no">${pad(t.pitch)}</span>
          <span class="run-name">${t.name}</span>
          ${state === 'done' ? `<span class="run-mark">${icon('check', 14)}</span>` : state === 'owed' ? '<span class="run-mark run-dot"></span>' : ''}
        </a></li>`
      }).join('')}</ol>
      <ul class="legend"><li><span class="key key-done"></span>Scored</li><li><span class="key key-owed"></span>Missed, still open</li><li><span class="key key-now"></span>On stage</li></ul>
    </section>`

    const owedPanel = owed.length ? `<section class="owed" aria-labelledby="owed-title">
        <h2 id="owed-title">${icon('alert', 18)} You still owe ${owed.length} ${owed.length === 1 ? 'ballot' : 'ballots'}</h2>
        <ul>${owed.map(t => `<li><span class="num">${pad(t.pitch)}</span><b>${t.name}</b><a class="btn btn-small" href="#score">Score now</a></li>`).join('')}</ul>
      </section>` : ''

    const next = teams.filter(t => t.pitch > live.onStage).slice(0, 3)
    const recent = [...mine].sort((a, b) => b - a).slice(0, 4)
    return shell('desk', `${stage}
      ${run}
      <div class="desk-grid">
        <div class="desk-col">
          ${owedPanel}
          <section class="block" aria-labelledby="next-title">
            <div class="section-head"><h2 id="next-title">Up next</h2><a class="link" href="#teams">All teams ${icon('arrow', 15)}</a></div>
            <ol class="list">${next.map(t => `<li><span class="num">${pad(t.pitch)}</span><span><b>${t.name}</b><small>${t.project}</small></span></li>`).join('')}</ol>
          </section>
        </div>
        <section class="block" aria-labelledby="recent-title">
          <div class="section-head"><h2 id="recent-title">Your recent ballots</h2><a class="link" href="#teams">All ballots ${icon('arrow', 15)}</a></div>
          <table class="table">
            <thead><tr><th scope="col">Team</th><th scope="col">Sent</th><th scope="col" class="r">Your score</th></tr></thead>
            <tbody>${recent.map(p => `<tr><th scope="row"><a href="#score?state=submitted">${team(p).name}</a><small>Pitch ${pad(p)}</small></th>
              <td>${time(submittedAt(p))}</td><td class="r"><b>${sum(final[team(p).id].j1)}</b><span class="of"> / ${max}</span></td></tr>`).join('')}</tbody>
          </table>
        </section>
      </div>`)
  }

  // ---------- Scorecard
  function scorecard(params) {
    const state = params.get('state') ?? 'progress'
    const t = team(live.onStage)
    const sent = state === 'submitted'
    const picks = sent ? final[t.id].j1 : state === 'empty' ? [] : [4, 3, 4, 5, 3, 4]
    const total = picks.reduce((a, b) => a + b, 0)
    const filled = picks.length
    const rows = rubric.map(([name, description], index) => {
      const value = picks[index]
      return `<fieldset class="crit ${value ? 'crit-set' : ''} ${index === filled && !sent ? 'crit-active' : ''}" id="c${index + 1}">
        <legend><span class="crit-no">${index + 1}</span><span class="crit-name">${name}</span></legend>
        <p class="crit-desc">${description}</p>
        <div class="pick" role="radiogroup" aria-label="${name}">${scale.map((label, s) =>
          `<label class="pick-${s + 1}"><input type="radio" name="c${index}" value="${s + 1}" ${value === s + 1 ? 'checked' : ''} ${sent ? 'disabled' : ''}><span class="pick-n">${s + 1}</span><span class="pick-l">${label}</span></label>`).join('')}</div>
      </fieldset>`
    }).join('')
    const map = rubric.map((_, index) => `<a href="#score" class="cell ${picks[index] ? 'cell-set' : ''} ${index === filled && !sent ? 'cell-active' : ''}" aria-label="Criterion ${index + 1}${picks[index] ? ', scored ' + picks[index] : ', not scored'}">${picks[index] ?? index + 1}</a>`).join('')
    const summary = sent ? `<p class="sent">${icon('lock', 16)} Submitted at ${time(new Date())}. This ballot is final.</p>
        <a class="btn btn-primary btn-wide" href="#score">Next: score Kiln, pitch 09 ${icon('arrow')}</a>` :
      `<button class="btn btn-primary btn-wide" type="button" ${filled < 10 ? 'disabled' : ''} data-open="confirm">Submit ballot</button>
        <p class="reason">${filled < 10 ? `${10 - filled} criteria left to score.` : 'Submitting makes your scores final.'}</p>
        <p class="kept">${icon('lock', 14)} Held on this device until you submit.</p>`
    return shell('score', `<div class="score-layout">
      <aside class="score-side" aria-label="Ballot summary">
        <a class="link back" href="#desk">${icon('back', 16)} Desk</a>
        <p class="stage-cue stage-cue-light">${sent ? 'Pitch ' + pad(t.pitch) : '<span class="onair" aria-hidden="true"></span>On stage · Pitch ' + pad(t.pitch)}</p>
        <h1 class="score-team">${t.name}</h1>
        <p class="muted">${t.project}</p>
        
        <div class="total"><span class="total-n">${total}</span><span class="total-of">/ ${max}</span></div>
        <p class="muted score-count">${filled} of 10 criteria scored</p>
        <div class="map" aria-label="Criteria">${map}</div>
        ${summary}
      </aside>
      <section class="score-main" aria-labelledby="sheet-title">
        <div class="sheet-head"><h2 id="sheet-title">RIXON 26 scorecard</h2>
          <ol class="scale-key" aria-label="Scale">${scale.map((label, s) => `<li><b>${s + 1}</b> ${label}</li>`).join('')}</ol>
          ${sent ? '' : '<p class="keys">Keys <kbd>1</kbd>–<kbd>5</kbd> score the highlighted criterion and move on.</p>'}
        </div>
        ${rows}
        <label class="field remarks">Private remarks <small>Optional. Only you see these.</small><textarea rows="3" ${sent ? 'disabled' : ''}>${sent ? 'Strong buyer clarity. Pricing needs a pilot number.' : ''}</textarea></label>
      </section>
      <div class="score-dock" aria-hidden="true"><span><b>${total}</b> / ${max}</span><span>${filled}/10</span><button class="btn btn-primary" ${filled < 10 || sent ? 'disabled' : ''}>${sent ? 'Submitted' : 'Submit'}</button></div>
    </div>
    <dialog class="dialog" id="confirm" aria-labelledby="confirm-title">
      <form method="dialog">
        <h2 id="confirm-title">Submit ballot for ${t.name}?</h2>
        <p>Total <b>${sum(final[t.id].j1)} / ${max}</b>. You can’t change a ballot after you submit it.</p>
        <ol class="confirm-list">${rubric.map(([name], i) => `<li><span>${i + 1}. ${name}</span><b>${final[t.id].j1[i]}</b></li>`).join('')}</ol>
        <div class="dialog-actions"><button class="btn btn-quiet" value="cancel" autofocus>Keep scoring</button><button class="btn btn-primary" value="ok" onclick="location.hash='score?state=submitted'">Submit ballot</button></div>
      </form>
    </dialog>`)
  }

  // ---------- Leaderboard
  function board() {
    const { ranked, awaiting } = standings()
    const ballots = Object.values(submitted).reduce((a, list) => a + list.length, 0)
    const top = 150
    const row = r => `<li class="rank-row ${r.rank <= 3 ? 'rank-top' : ''}">
      <span class="rank">${r.rank}<small>${r.tied ? 'tied' : ''}</small></span>
      <span class="rank-team"><b>${r.team.name}</b><small>Pitch ${pad(r.team.pitch)} · ${r.team.project}</small></span>
      <span class="rank-bar" aria-hidden="true"><span style="width:${(r.total / top * 100).toFixed(1)}%"></span></span>
      <span class="rank-judges">${r.scores.map(s => `<span title="${s.judge.name}">${s.judge.id === 'j1' ? 'You' : 'J' + s.judge.seat} <b>${sum(s.ballot)}</b></span>`).join('')}</span>
      <span class="rank-total"><b>${r.total}</b><small>/ ${top}</small></span>
    </li>`
    return shell('board', `<header class="page-head">
        <div><h1>Leaderboard</h1><p class="muted">Provisional. A team is ranked once all three judges have submitted.</p></div>
        <div class="tally"><b>${ballots}</b><span>of ${teams.length * 3} ballots in</span><span class="meter"><span style="width:${ballots / 60 * 100}%"></span></span></div>
      </header>
      <div class="toolbar">
        <div class="seg" role="group" aria-label="Show"><button aria-pressed="true">All ${teams.length}</button><button aria-pressed="false">Ranked ${ranked.length}</button><button aria-pressed="false">Awaiting ${awaiting.length}</button></div>
        <label class="search">${icon('search', 16)}<input type="search" placeholder="Search team or pitch number" aria-label="Search teams"></label>
      </div>
      <section aria-labelledby="ranked-title"><h2 id="ranked-title" class="group-title">Ranked <span>${ranked.length}</span></h2>
        <ol class="ranks">${ranked.map(row).join('')}</ol>
        <p class="scale-note" aria-hidden="true"><span>0</span><span>Combined score, common scale to 150</span><span>150</span></p>
      </section>
      <section aria-labelledby="await-title"><h2 id="await-title" class="group-title">Awaiting ballots <span>${awaiting.length}</span></h2>
        <ul class="await">${awaiting.map(r => {
          const yours = r.scores[0].ballot
          return `<li><span class="num">${pad(r.team.pitch)}</span><b>${r.team.name}</b>
            <span class="dots" aria-label="${r.count} of 3 ballots">${r.scores.map(s => `<i class="${s.ballot ? 'on' : ''}"></i>`).join('')}</span>
            <span class="await-note">${yours ? `${r.count} of 3 in` : r.team.pitch < live.onStage ? '<a class="link" href="#score">Your ballot is missing</a>' : r.team.pitch === live.onStage ? 'On stage now' : 'Not pitched yet'}</span></li>`
        }).join('')}</ul>
      </section>`)
  }

  // ---------- Team list (judge)
  function teamList() {
    return shell('teams', `<header class="page-head"><div><h1>Teams</h1><p class="muted">Run of show order. Your ballot status is on the right.</p></div></header>
      <div class="toolbar">
        <div class="seg" role="group" aria-label="Show"><button aria-pressed="true">All ${teams.length}</button><button aria-pressed="false">Scored ${mine.length}</button><button aria-pressed="false">Not scored ${teams.length - mine.length}</button></div>
        <label class="search">${icon('search', 16)}<input type="search" placeholder="Search team, project or number" aria-label="Search teams"></label>
      </div>
      <ol class="roster">${teams.map(t => {
        const done = mine.includes(t.pitch), now = t.pitch === live.onStage
        return `<li class="${now ? 'roster-now' : ''}"><span class="num">${pad(t.pitch)}</span>
          <span class="roster-team"><a href="#team"><b>${t.name}</b></a><small>${t.project}</small></span>
          <span class="roster-status">${now ? '<span class="chip chip-live"><span class="onair"></span>On stage</span>' : done ? `<span class="chip chip-ok">${icon('check', 14)} Scored ${sum(final[t.id].j1)}</span>` : t.pitch < live.onStage ? '<span class="chip chip-warn">Not scored</span>' : '<span class="chip">Upcoming</span>'}</span>
          <a class="btn btn-small ${done ? 'btn-quiet' : ''}" href="#score${done ? '?state=submitted' : ''}">${done ? 'View' : 'Score'}</a></li>`
      }).join('')}</ol>`)
  }

  // ---------- Team brief
  function brief() {
    const t = team(live.onStage)
    const sections = [
      ['Problem and solution', [['Customer pain point', 'Municipal complaint desks log calls on paper registers. Complaints wait 6–11 days before reaching the right department, and 30% are never routed.'], ['Proposed solution', 'A shared complaint inbox that classifies each complaint by ward and department, assigns an owner and sends the citizen an SMS status link.'], ['Current state', 'Paper registers and WhatsApp forwarding between clerks.'], ['Measurable improvement', 'Routing time from 6 days to under 4 hours in a two-ward pilot.']]],
      ['Customers and market', [['Target end user', 'Complaint desk clerks and ward supervisors.'], ['Economic buyer', 'Town municipal administration, IT budget holder.'], ['Initial market segment', 'Tehsil municipal offices in Punjab with 4–12 wards.']]],
      ['Revenue and competition', [['Monetization model', 'Annual licence per office plus SMS usage.'], ['Pricing and value capture', 'PKR 480,000 per office per year; SMS billed at cost plus 15%.'], ['Competitors and alternatives', 'Provincial citizen portal, generic helpdesk tools, status quo paper.']]],
    ]
    return shell('team', `<a class="link back" href="#teams">${icon('back', 16)} Teams</a>
      <header class="brief-head">
        <div><p class="stage-cue stage-cue-light"><span class="onair" aria-hidden="true"></span>On stage · Pitch ${pad(t.pitch)}</p><h1>${t.name}</h1><p class="muted">${t.project}</p></div>
        <dl class="facts"><div><dt>Track</dt><dd>${t.track}</dd></div><div><dt>Team size</dt><dd>${t.size}</dd></div><div><dt>Entry ID</dt><dd>${t.entry}</dd></div></dl>
        <a class="btn btn-live" href="#score">Score this pitch ${icon('arrow')}</a>
      </header>
      <div class="brief-layout">
        <nav class="brief-nav" aria-label="On this page">${sections.map(([title], i) => `<a href="#team" ${i === 0 ? 'aria-current="true"' : ''}>${title}</a>`).join('')}<a href="#team">Team</a></nav>
        <div class="brief-body">${sections.map(([title, facts]) => `<section class="brief-sec"><h2>${title}</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>`).join('')}</div>
        <aside class="brief-team" aria-labelledby="members-title">
          <h2 id="members-title">Team</h2>
          <ul class="members">
            <li><b>${t.lead}</b><small>Team lead · BS Software Engineering, semester 7</small><a class="contact" href="#team">${icon('mail', 15)} lead@example.edu</a><a class="contact" href="#team">${icon('phone', 15)} 0300 0000000</a></li>
            <li><b>Areeba Khalid</b><small>SAP 0004417</small><a class="contact" href="#team">${icon('mail', 15)} member@example.edu</a></li>
            <li><b>Shoaib Akhtar</b><small>SAP 0004452</small><span class="chip chip-warn">Email missing</span></li>
          </ul>
        </aside>
      </div>`)
  }

  // ---------- Organizer control room
  function control(params) {
    const blocked = params.get('state') !== 'ready'
    const current = team(live.onStage), next = team(live.onStage + 1)
    const ballots = Object.values(submitted).reduce((a, list) => a + list.length, 0)
    const missing = 60 - ballots
    const perJudge = judges.map(j => ({ j, n: submitted[j.id].length, behind: teams.filter(t => t.pitch < live.onStage && !submitted[j.id].includes(t.pitch)) }))
    return shell('control', `<section class="console" aria-labelledby="console-title">
        <div class="console-now">
          <p class="stage-cue"><span class="onair" aria-hidden="true"></span>On stage · Pitch ${pad(current.pitch)} of ${teams.length}</p>
          <h1 id="console-title">${current.name}</h1>
          <p class="stage-project">${current.project}</p>
          
        </div>
        <div class="console-next">
          <p class="console-label">Next up</p>
          <p class="console-team"><span class="num num-dark">${pad(next.pitch)}</span>${next.name}</p>
          <button class="btn btn-live btn-wide" type="button">Bring ${next.name} on stage ${icon('arrow')}</button>
          <div class="console-row"><button class="btn btn-ondark" type="button">${icon('back', 16)} Previous</button><button class="btn btn-ondark" type="button">Clear stage</button><button class="btn btn-ondark" type="button">Jump to…</button></div>
        </div>
      </section>
      <div class="control-grid">
        <section class="block" aria-labelledby="judges-title">
          <div class="section-head"><h2 id="judges-title">Judges</h2><p class="muted">${ballots} of 60 ballots in</p></div>
          <ul class="judge-rows">${perJudge.map(({ j, n, behind }) => `<li>
            <span class="judge-id"><b>${j.name}</b><small>Seat ${j.seat}</small></span>
            <span class="meter"><span style="width:${n / 20 * 100}%"></span></span>
            <span class="judge-n"><b>${n}</b>/20</span>
            <span class="judge-flag">${behind.length ? `<span class="chip chip-warn">Owes ${behind.map(t => pad(t.pitch)).join(', ')}</span>` : '<span class="chip chip-ok">Up to date</span>'}</span>
          </li>`).join('')}</ul>
        </section>
        <section class="block close-card" aria-labelledby="close-title">
          <h2 id="close-title">Close judging</h2>
          ${blocked ? `<p><b>${missing} ballots</b> are still missing. Closing unlocks when every team has three.</p>
            <button class="btn btn-primary btn-wide" disabled>Close judging</button>
            <p class="reason">${icon('lock', 14)} 8 teams haven’t pitched yet.</p>` :
            `<p>All 60 ballots are in. Closing makes the standings final and opens Results.</p><button class="btn btn-primary btn-wide">Close judging</button>`}
        </section>
      </div>
      <section class="block" aria-labelledby="matrix-title">
        <div class="section-head"><h2 id="matrix-title">Ballot matrix</h2>
          <div class="seg" role="group" aria-label="Show"><button aria-pressed="true">All teams</button><button aria-pressed="false">Missing only</button></div></div>
        <div class="matrix-wrap"><table class="matrix">
          <thead><tr><th scope="col">Pitch</th>${judges.map(j => `<th scope="col">${j.short}</th>`).join('')}<th scope="col" class="r">In</th></tr></thead>
          <tbody>${teams.map(t => {
            const cells = judges.map(j => submitted[j.id].includes(t.pitch))
            const n = cells.filter(Boolean).length
            const now = t.pitch === live.onStage, past = t.pitch < live.onStage
            return `<tr class="${now ? 'm-now' : ''}"><th scope="row"><span class="num">${pad(t.pitch)}</span>${t.name}${now ? ' <span class="chip chip-live"><span class="onair"></span>On stage</span>' : ''}</th>
              ${cells.map((on, i) => `<td><span class="cellmark ${on ? 'cm-on' : past ? 'cm-miss' : ''}" aria-label="${judges[i].short}: ${on ? 'submitted' : past ? 'missing' : 'not yet'}">${on ? icon('check', 13) : ''}</span></td>`).join('')}
              <td class="r ${n === 3 ? 'ok' : ''}">${n}/3</td></tr>`
          }).join('')}</tbody>
        </table></div>
      </section>`, 'organizer')
  }

  // ---------- Organizer results
  function results() {
    const { ranked } = standings('final')
    return shell('results', `<header class="page-head">
        <div><h1>Final results</h1><p class="muted">Judging closed at ${time(new Date(new Date().setHours(17, 42, 0, 0)))}. All 60 ballots counted. Ties share a rank.</p></div>
        <div class="head-actions"><button class="btn btn-quiet">${icon('print', 16)} Print</button><button class="btn btn-primary">${icon('download', 16)} Export CSV</button></div>
      </header>
      <ol class="podium">${ranked.filter(r => r.rank <= 3).map(r => `<li class="podium-${r.rank}"><span class="podium-rank">${r.rank}${['st', 'nd', 'rd'][r.rank - 1]}${r.tied ? ' · tied' : ''}</span><b>${r.team.name}</b><small>${r.team.project}</small><span class="podium-score">${r.total}<small> / 150</small></span></li>`).join('')}</ol>
      <section class="block" aria-labelledby="final-title">
        <div class="section-head"><h2 id="final-title">Full standings</h2><p class="muted">Per-judge totals out of 50</p></div>
        <div class="matrix-wrap"><table class="table results">
          <thead><tr><th scope="col">Rank</th><th scope="col">Team</th>${judges.map(j => `<th scope="col" class="r">${j.short}</th>`).join('')}<th scope="col" class="r">Total</th><th scope="col" class="r">%</th></tr></thead>
          <tbody>${ranked.map(r => `<tr><td><span class="rank-chip">${r.rank}</span>${r.tied ? '<small class="tie">tied</small>' : ''}</td><th scope="row">${r.team.name}<small>Pitch ${pad(r.team.pitch)}</small></th>
            ${r.scores.map(s => `<td class="r">${sum(s.ballot)}</td>`).join('')}<td class="r"><b>${r.total}</b></td><td class="r">${(r.total / 1.5).toFixed(1)}</td></tr>`).join('')}</tbody>
        </table></div>
      </section>`, 'organizer', 'closed')
  }

  // ---------- Organizer judges (access)
  function panel() {
    return shell('panel', `<header class="page-head"><div><h1>Judges</h1><p class="muted">Three seats. Assignments are locked while judging is open. Access can still be paused.</p></div></header>
      <ul class="seats">${judges.map(j => `<li class="block seat">
        <span class="seat-no">Seat ${j.seat}</span><h2>${j.name}</h2>
        <p class="login"><span>Judge ID</span><code>${j.loginId}</code><button class="ghost-icon" aria-label="Copy judge ID">${icon('copy', 16)}</button></p>
        <p><span class="chip chip-ok">Sign-in enabled</span> <span class="muted">${submitted[j.id].length} ballots sent</span></p>
        <div class="seat-actions"><button class="btn btn-quiet btn-small">Reset password</button><button class="btn btn-quiet btn-small danger">Pause access</button></div>
      </li>`).join('')}</ul>`, 'organizer')
  }

  function roster() {
    return shell('roster', `<header class="page-head"><div><h1>Teams</h1><p class="muted">Roster and pitch order are locked while judging is open. Details stay editable.</p></div></header>
      <div class="toolbar"><label class="search">${icon('search', 16)}<input type="search" placeholder="Search name, entry ID or track" aria-label="Search teams"></label><button class="btn btn-quiet" disabled>${icon('lock', 15)} Add team</button></div>
      <ol class="roster">${teams.map(t => `<li><span class="num">${pad(t.pitch)}</span><span class="roster-team"><a href="#team"><b>${t.name}</b></a><small>${t.entry} · ${t.project}</small></span>
        <span class="roster-status">${t.pitch % 6 === 2 ? '<span class="chip chip-warn">Member details need review</span>' : ''}</span><a class="btn btn-small btn-quiet" href="#team">Open</a></li>`).join('')}</ol>`, 'organizer')
  }

  const screens = { signin: signIn, desk, score: scorecard, board, teams: teamList, team: brief, control, results, panel, roster }
  window.PR_UI = { shell, icon, pad, time, team, screens, standings, judges, teams, submitted, sum, final }
  Object.assign(screens, (window.PR_EXTRA ?? (() => ({})))(window.PR_UI))

  function render() {
    const [route, query] = (location.hash.slice(1) || 'desk').split('?')
    const params = new URLSearchParams(query)
    const draw = screens[route] ?? desk
    document.querySelector('#app').innerHTML = draw(params)
    document.querySelectorAll('[data-review] a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href').slice(1) === (location.hash.slice(1) || 'desk')))
    document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => $('#' + button.dataset.open)?.showModal()))
    window.scrollTo(0, 0)
    document.dispatchEvent(new CustomEvent('pr:render', { detail: { route, params } }))
  }
  window.addEventListener('hashchange', render)
  render()
})()
