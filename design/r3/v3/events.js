// r3 screens: many events, per-event criteria, live roster changes. Extends the approved r2 renderer.
window.PR_EXTRA = ({ shell, icon, pad, teams, judges, submitted, standings, sum, final, screens }) => {
  const extra = {
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    trash: '<path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9"/><path d="M10 13h4"/>',
  }
  const ic = (name, size = 16) => extra[name]
    ? `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${extra[name]}</svg>`
    : icon(name, size)

  // ---------- Sample events (synthetic)
  const events = [
    { id: 'rx27', name: 'RIXON 27', edition: 'Software entry', status: 'JUDGING', current: true, teams: 20, active: 19, judges: 3, criteria: 10, ballots: 33, required: 57, date: 'Today' },
    { id: 'hk27', name: 'Health-Tech Sprint', edition: 'Spring cohort', status: 'SETUP', teams: 6, active: 6, judges: 2, criteria: 6, ballots: 0, required: 12, date: 'Planned · 14 Feb 2027' },
    { id: 'rx26', name: 'RIXON 26', edition: 'Software entry', status: 'COMPLETED', teams: 28, active: 23, judges: 3, criteria: 10, ballots: 69, required: 69, date: 'Closed 3 Dec 2026', winner: 'ShipLane' },
    { id: 'rx25', name: 'RIXON 25', edition: 'Software entry', status: 'COMPLETED', teams: 17, active: 17, judges: 3, criteria: 8, ballots: 51, required: 51, date: 'Closed 6 Dec 2025', winner: 'Medtrack' },
  ]
  const statusChip = e => e.status === 'JUDGING'
    ? '<span class="chip chip-live"><span class="onair"></span>Judging open</span>'
    : e.status === 'SETUP' ? '<span class="chip">Setup</span>' : `<span class="chip chip-ok">${ic('check', 13)} Completed</span>`

  // ---------- Events
  function eventsScreen(params) {
    const empty = params.get('state') === 'empty'
    const current = events.find(e => e.current)
    const others = events.filter(e => !e.current)
    const newDialog = `<dialog class="dialog dialog-wide" id="new-event" aria-labelledby="new-event-title">
      <form method="dialog" class="form">
        <h2 id="new-event-title">New event</h2>
        <p class="muted">It starts in Setup. Judges and teams are added inside the event. Nothing changes for the event that is live now.</p>
        <label class="field"><span>Event name</span><input value="Fintech Demo Day" maxlength="120" required></label>
        <label class="field"><span>Edition or track <small>optional</small></span><input placeholder="e.g. Software entry"></label>
        <fieldset class="field"><legend>Judging criteria</legend>
          <label class="choice"><input type="radio" name="crit" checked><span><b>Copy from an earlier event</b><small>Edit them afterwards in Criteria.</small></span>
            <select aria-label="Copy criteria from"><option>RIXON 26 · 10 criteria · 1–5</option><option>RIXON 25 · 8 criteria · 1–5</option><option>Health-Tech Sprint · 6 criteria · 1–10</option></select></label>
          <label class="choice"><input type="radio" name="crit"><span><b>Start with none</b><small>Add each criterion yourself.</small></span></label>
        </fieldset>
        <div class="dialog-actions"><button class="btn btn-quiet" value="cancel">Cancel</button><button class="btn btn-primary" value="ok">Create event</button></div>
      </form>
    </dialog>`
    if (empty) {
      return shell('events', `<header class="page-head"><div><h1>Events</h1></div></header>
        <section class="block empty-state"><span class="empty-icon">${ic('archive', 22)}</span><h2>No events yet</h2>
          <p class="muted">Create your first event, then add its judges, teams and criteria.</p>
          <button class="btn btn-primary" data-open="new-event">${ic('plus')} New event</button></section>${newDialog}`, 'organizer', 'setup', { event: { name: 'No event', edition: 'Create one to start' } })
    }
    return shell('events', `<header class="page-head">
        <div><h1>Events</h1><p class="muted">One event is current at a time. Judges always sign in to the current event.</p></div>
        <div class="head-actions"><button class="btn btn-primary" data-open="new-event">${ic('plus')} New event</button></div>
      </header>
      <section class="current-event" aria-labelledby="cur-title">
        <div class="ce-main">
          <p class="stage-cue"><span class="onair" aria-hidden="true"></span>Current event</p>
          <h2 id="cur-title">${current.name}<small>${current.edition}</small></h2>
          <dl class="ce-facts"><div><dt>Teams</dt><dd>${current.active}<small> active of ${current.teams}</small></dd></div><div><dt>Judges</dt><dd>${current.judges}</dd></div><div><dt>Criteria</dt><dd>${current.criteria}</dd></div><div><dt>Ballots</dt><dd>${current.ballots}<small> of ${current.required}</small></dd></div></dl>
        </div>
        <div class="ce-actions"><a class="btn btn-light" href="#control">Open control room ${ic('arrow')}</a></div>
      </section>
      <section class="block" aria-labelledby="all-title">
        <div class="section-head"><h2 id="all-title">Other events</h2><p class="muted">Completed events are read-only</p></div>
        <ul class="event-list">${others.map(e => `<li>
          <span class="ev-name"><b>${e.name}</b><small>${e.edition} · ${e.date}</small></span>
          <span class="ev-stat">${statusChip(e)}</span>
          <span class="ev-num"><b>${e.active}</b><small>teams</small></span>
          <span class="ev-num"><b>${e.criteria}</b><small>criteria</small></span>
          <span class="ev-win">${e.winner ? `<small>Winner</small><b>${e.winner}</b>` : '<small>Not judged yet</small>'}</span>
          <span class="ev-act">${e.status === 'COMPLETED'
            ? '<a class="btn btn-small btn-quiet" href="#archive">View results</a>'
            : '<a class="btn btn-small btn-quiet" href="#criteria">Set up</a><button class="btn btn-small btn-quiet" data-open="make-current">Make current</button>'}</span>
        </li>`).join('')}</ul>
      </section>
      ${newDialog}
      <dialog class="dialog" id="make-current" aria-labelledby="mc-title"><form method="dialog">
        <h2 id="mc-title">Make Health-Tech Sprint current?</h2>
        <p class="muted">RIXON 27 is still judging. Close its judging first, or it stays open with no one able to reach it.</p>
        <p class="reason">${ic('lock', 14)} Available once RIXON 27 is completed.</p>
        <div class="dialog-actions"><button class="btn btn-quiet" value="cancel" autofocus>Keep RIXON 27</button><button class="btn btn-primary" disabled>Make current</button></div>
      </form></dialog>`, 'organizer', 'open', { event: { name: 'RIXON 27', edition: 'Software entry' } })
  }

  // ---------- Criteria
  const criteria = [
    ['Problem & Beachhead Market Specificity', 'Customer friction, homogeneous target segment, pain point clarity', 5],
    ['End User vs. Economic Buyer Profile', 'Distinction between software operator (User) & budget holder (Buyer)', 5],
    ['Quantified Value Proposition', 'As-Is vs. Possible State gains (measurable time, cost, efficiency ROI)', 5],
    ['Sustainable Business & Revenue Model', "Monetization mechanics (SaaS, fee); disqualifies 'free' or 'ads-only'", 5],
    ['Core Capability & Defensible Moat', 'Unfair technical or workflow advantage competitors cannot copy', 5],
    ['Go-To-Market & Customer Acquisition', 'Acquisition channel feasibility, onboarding path, sales cost efficiency', 5],
    ['Market Scalability & TAM Potential', 'Total Addressable Market growth, expansion beyond beachhead segment', 5],
    ['Commercial Innovation & Originality', 'Novelty vs. status-quo alternatives, commercial viability of concept', 5],
    ['Pitch Delivery & Time Management', 'Pacing, visual narrative quality, adherence to 5–7 min pitch limit', 10],
    ['Live Q&A Defense', 'Depth of domain mastery, team confidence, defense during judge Q&A', 5],
  ]
  function criteriaScreen(params) {
    const live = params.get('state') === 'live'
    const total = criteria.reduce((a, c) => a + c[2], 0)
    const rows = criteria.map(([name, desc, max], i) => `<li class="cr${i === 8 && !live ? ' cr-edit' : ''}">
      <span class="num">${pad(i + 1)}</span>
      ${i === 8 && !live ? `<div class="cr-form">
          <label class="field"><span>Name</span><input value="${name}"></label>
          <label class="field"><span>What judges look for</span><textarea rows="2">${desc}</textarea></label>
          <div class="cr-form-row"><label class="field field-inline"><span>Highest score</span><select><option>5</option><option selected>10</option><option>3</option><option>4</option><option>6</option><option>7</option><option>8</option><option>9</option></select></label>
          <p class="muted">Judges pick a whole number from 1 to 10.</p>
          <span class="cr-form-actions"><button class="btn btn-small btn-quiet">Cancel</button><button class="btn btn-small btn-primary">Save</button></span></div>
        </div>` : `<span class="cr-text"><b>${name}</b><small>${desc}</small></span>
      <span class="cr-max"><b>1–${max}</b><small>points</small></span>
      <span class="cr-act">${live
        ? `<button class="ghost-icon" aria-label="Edit wording of ${name}">${ic('pencil')}</button>`
        : `<button class="ghost-icon" aria-label="Move ${name} up" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button><button class="ghost-icon" aria-label="Move ${name} down" ${i === criteria.length - 1 ? 'disabled' : ''}>${ic('down')}</button><button class="ghost-icon" aria-label="Edit ${name}">${ic('pencil')}</button><button class="ghost-icon danger" aria-label="Remove ${name}">${ic('trash')}</button>`}</span>`}
    </li>`).join('')
    return shell('criteria', `<header class="page-head">
        <div><h1>Criteria</h1><p class="muted">${live ? 'Judging is open. You can fix the wording of a criterion. Its points and the list are locked so every submitted ballot stays valid.' : 'What judges score in this event, in the order they see it.'}</p></div>
        ${live ? '' : `<div class="head-actions"><button class="btn btn-primary">${ic('plus')} Add criterion</button></div>`}
      </header>
      <div class="cr-sum" role="status"><span><b>${criteria.length}</b> criteria</span><span>Each judge scores out of <b>${total}</b></span><span>A team can reach <b>${total * judges.length}</b> with ${judges.length} judges</span>${live ? `<span class="chip">${ic('lock', 13)} Points locked</span>` : ''}</div>
      <ol class="cr-list block">${rows}</ol>`, 'organizer', live ? 'open' : 'setup', { event: live ? { name: 'RIXON 27', edition: 'Software entry' } : { name: 'Health-Tech Sprint', edition: 'Spring cohort' } })
  }

  // ---------- Teams, changeable while judging
  const inactive = new Set([7, 17])
  function rosterScreen(params) {
    const state = params.get('state')
    const ballotsFor = pitch => judges.filter(j => submitted[j.id].includes(pitch)).length
    const rows = teams.map(t => {
      const off = inactive.has(t.pitch), n = ballotsFor(t.pitch)
      return `<li class="${off ? 'roster-off' : ''}">
        <span class="num">${pad(t.pitch)}</span>
        <span class="roster-team"><a href="#team"><b>${t.name}</b></a><small>${t.entry} · ${t.project}</small></span>
        <span class="roster-status">${off ? '<span class="chip">Inactive</span>' : ''}<span class="ballot-n" title="Submitted ballots">${n}/3</span></span>
        <span class="row-actions">
          <button class="btn btn-small btn-quiet">${off ? `${ic('play', 13)} Activate` : `${ic('pause', 13)} Deactivate`}</button>
          <button class="ghost-icon" aria-label="Edit ${t.name}">${ic('pencil')}</button>
          <button class="ghost-icon danger" aria-label="Delete ${t.name}" data-open="${n ? 'del-blocked' : 'del-ok'}">${ic('trash')}</button>
        </span></li>`
    }).join('')
    const html = shell('roster', `<header class="page-head">
        <div><h1>Teams</h1><p class="muted">Judging is open. You can still add, edit, deactivate or delete teams. Judges see changes within a few seconds.</p></div>
        <div class="head-actions"><button class="btn btn-quiet">Import CSV</button><button class="btn btn-primary">${ic('plus')} Add team</button></div>
      </header>
      <div class="toolbar">
        <div class="seg" role="group" aria-label="Show"><button aria-pressed="true">All ${teams.length}</button><button aria-pressed="false">Active ${teams.length - inactive.size}</button><button aria-pressed="false">Inactive ${inactive.size}</button></div>
        <label class="search">${ic('search')}<input type="search" placeholder="Search name, entry ID or track" aria-label="Search teams"></label>
      </div>
      <ol class="roster roster-manage">${rows}</ol>
      <dialog class="dialog" id="del-blocked" aria-labelledby="db-title"><form method="dialog">
        <h2 id="db-title">Kiln can’t be deleted</h2>
        <p>Two judges have already submitted scores for Kiln. Deleting would erase their work.</p>
        <p class="muted">Deactivate it instead. It leaves the judges’ lists, the standings and the ballot count, and its scores are kept. You can activate it again at any time.</p>
        <div class="dialog-actions"><button class="btn btn-quiet" value="cancel" autofocus>Cancel</button><button class="btn btn-primary" value="ok">${ic('pause', 14)} Deactivate Kiln</button></div>
      </form></dialog>
      <dialog class="dialog" id="del-ok" aria-labelledby="do-title"><form method="dialog">
        <h2 id="do-title">Delete Lexi?</h2>
        <p>No judge has submitted scores for Lexi. The team and its registration details are removed from RIXON 27.</p>
        <p class="muted">This can’t be undone. To hide it for now, deactivate it instead.</p>
        <div class="dialog-actions"><button class="btn btn-quiet" value="cancel" autofocus>Cancel</button><button class="btn btn-danger" value="ok">${ic('trash', 14)} Delete team</button></div>
      </form></dialog>`, 'organizer', 'open', { event: { name: 'RIXON 27', edition: 'Software entry' } })
    if (state === 'blocked' || state === 'delete') {
      queueMicrotask(() => document.getElementById(state === 'blocked' ? 'del-blocked' : 'del-ok')?.showModal())
    }
    return html
  }

  // ---------- A past event, read only
  function archiveScreen() {
    const { ranked } = standings('final')
    const banner = `<div class="archive-bar" role="note"><span>${ic('archive', 16)} <b>RIXON 26</b> · Completed 3 Dec 2026 · Read only</span><a class="link" href="#control">Back to RIXON 27</a></div>`
    return shell('archive', `<header class="page-head">
        <div><h1>Final results</h1><p class="muted">23 active teams. All 69 ballots counted. Ties share a rank.</p></div>
        <div class="head-actions"><button class="btn btn-quiet">${ic('print')} Print</button><button class="btn btn-primary">${ic('download')} Export CSV</button></div>
      </header>
      <div class="seg seg-tabs" role="tablist" aria-label="RIXON 26 records"><button role="tab" aria-selected="true">Results</button><button role="tab" aria-selected="false">Teams</button><button role="tab" aria-selected="false">Judges</button><button role="tab" aria-selected="false">Criteria</button></div>
      <section class="block" aria-labelledby="ar-title">
        <div class="section-head"><h2 id="ar-title">Full standings</h2><p class="muted">Per-judge totals out of 50</p></div>
        <div class="matrix-wrap"><table class="table results">
          <thead><tr><th scope="col">Rank</th><th scope="col">Team</th>${judges.map(j => `<th scope="col" class="r">${j.short}</th>`).join('')}<th scope="col" class="r">Total</th></tr></thead>
          <tbody>${ranked.slice(0, 12).map(r => `<tr><td><span class="rank-chip">${r.rank}</span>${r.tied ? '<small class="tie">tied</small>' : ''}</td><th scope="row">${r.team.name}<small>Pitch ${pad(r.team.pitch)}</small></th>
            ${r.scores.map(s => `<td class="r">${sum(s.ballot)}</td>`).join('')}<td class="r"><b>${r.total}</b></td></tr>`).join('')}</tbody>
        </table></div>
      </section>`, 'organizer', 'closed', { event: { name: 'RIXON 26', edition: 'Completed' }, banner, nav: false })
  }

  // ---------- Judge whose event has ended
  function judgeEnded() {
    return `<main class="signin">
      <section class="signin-stage">
        <a class="brand" href="#signin"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>PitchRank</a>
        <div><h1>RIXON 26</h1><p>Software entry · Completed 3 Dec 2026</p></div>
      </section>
      <section class="signin-form"><form>
        <h2>This event has ended</h2>
        <p class="muted">Your judge ID belongs to RIXON 26, which is completed. Thank you for judging. For a new event, the organizer gives you a new judge ID.</p>
        <a class="btn btn-quiet btn-wide" href="#signin">Back to sign in</a>
      </form></section>
    </main>`
  }

  return { events: eventsScreen, criteria: criteriaScreen, roster: rosterScreen, archive: archiveScreen, ended: judgeEnded }
}
