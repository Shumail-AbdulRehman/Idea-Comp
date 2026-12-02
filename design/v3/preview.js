// Local review fixtures. Reloading restores the original example.
const names = ['Alpha','Nexus','Phoenix','Ember','Cedar','Iris','Horizon','Vision','Nova','Quantum','Innovators','Atlas','Beacon','Willow','Meridian','Prism','Orbit','Summit','Harbor','Mosaic','Ripple','Delta','Flux','Lumen'];
const titles = ['Smart Agriculture Platform','AI-Powered Healthcare Assistant','Financial Inclusion Solution','Heat Recovery for Small Factories','Clean Water Monitoring','Accessible Wayfinding','Smart Energy Monitoring','Digital Education Platform','Intelligent Transportation System','AI Security Platform','Intelligent Waste Management','Campus Navigation','Coastal Flood Alerts','Crop Disease Detection','Rural Telemedicine','Accessible Science Labs','Satellite Crop Mapping','Portable Cold Storage','Low-Cost Water Filtration','Language Learning Studio','Leak Detection Network','River Health Monitoring','Fleet Energy Planner','Solar Classroom Lighting'];
const criteria = [
  [
    "Problem & Beachhead Market Specificity",
    "Customer friction, homogeneous target segment, pain point clarity"
  ],
  [
    "End User vs. Economic Buyer Profile",
    "Distinction between software operator (User) & budget holder (Buyer)"
  ],
  [
    "Quantified Value Proposition (As-Is vs. Possible State)",
    "As-Is vs. Possible State gains (measurable time, cost, efficiency ROI)"
  ],
  [
    "Sustainable Business & Revenue Model",
    "Monetization mechanics (SaaS, fee); disqualifies 'free' or 'ads-only'"
  ],
  [
    "Core Capability & Defensible Moat",
    "Unfair technical/workflow secret sauce non-replicable by competitors"
  ],
  [
    "Go-To-Market (GTM) & Customer Acquisition Strategy",
    "Acquisition channel feasibility, onboarding path, sales cost efficiency"
  ],
  [
    "Market Scalability & TAM Potential",
    "Total Addressable Market growth, expansion beyond beachhead segment"
  ],
  [
    "Commercial Innovation & Market Originality",
    "Novelty vs. status-quo alternatives, commercial viability of concept"
  ],
  [
    "Pitch Delivery & Time Management (5–7 Mins)",
    "Pacing, visual narrative quality, adherence to 5–7 min pitch limit"
  ],
  [
    "Live Q&A Defense & Commercial Ownership",
    "Depth of domain mastery, team confidence, defense during judge Q&A"
  ]
];
const scale = ['Poor','Below average','Average','Good','Excellent'];
const seeded = [[47,48,47],[48,47,47],[45,47,45],[42,43,42],[42,0,43],[40,0,0],[45,43,43],[43,43,45],[0,42,45]];
const teams = names.map((name,i) => ({name:'Team '+name,title:titles[i],id:i+1,ballots:[0,1,2].map(j=>{
  const total=seeded[i]?.[j] || 0;
  return {scores:total ? criteria.map((_,k)=>Math.floor(total/criteria.length)+(k<total%criteria.length?1:0)) : i===8 && j===0 ? [5,4,4,5,...Array(criteria.length-4).fill(0)] : Array(criteria.length).fill(0),submitted:!!total,comment:''};
})}));
const icons={desk:'M3 3h7v8H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 15h7v6H3z',teams:'M4 6h16 M4 12h16 M4 18h16',ballot:'M5 3h14v18H5z M8 11l3 3 5-6',rank:'M3 20h18 M5 17v-6h3v6 M11 17V4h3v13 M17 17V8h3v9',exit:'M10 4H4v16h6 M10 12h11 M17 8l4 4-4 4',event:'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4',arrow:'M4 12h15 M14 6l6 6-6 6',stage:'M3 5h18v12H3z M8 21l4-4 4 4',menu:'M3 6h18 M3 12h18 M3 18h18'};
const icon=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const badge=(s,c='')=>'<span class="chip '+c+'">'+s+'</span>';
const link=(s,to,c='')=>'<a class="button '+c+'" href="#'+to+'">'+s+'</a>';
const brand='<div class="brand"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>PitchRank</div>';
const number=n=>String(n).padStart(2,'0');
const sum=a=>a.reduce((total,n)=>total+n,0);
const count=t=>t.ballots.filter(b=>b.submitted).length;
const total=t=>sum(t.ballots.map(b=>sum(b.scores)));
const pct=(n,d)=>Math.round(n/d*100);
const status=b=>b.submitted?'Submitted':b.scores.some(Boolean)||b.comment?'Draft':'Not started';
const chip=b=>badge(status(b),b.submitted?'good':status(b)==='Draft'?'warm':'');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const heading=(title,desc,aside='')=>'<header class="heading"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+aside+'</header>';
const block=(title,content,more='')=>'<section class="panel table-panel"><div class="section-head table-title"><h2>'+title+'</h2>'+more+'</div>'+content+'</section>';
const table=(cols,rows)=>'<div class="table-wrap" tabindex="0"><table><thead><tr>'+cols.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const bar=(label,value,n,max,cls='')=>'<div class="'+cls+'"><div class="bar-label"><span>'+label+'</span><strong>'+value+'</strong></div><div class="track" aria-hidden="true"><i style="width:'+n/max*100+'%"></i></div></div>';
let judge=0, presenting=9, closed=false;
let page,team,saveTimer,toastTimer;
const app=document.querySelector('#app'),dialog=document.querySelector('dialog');
const judges = ['Amira Reyes', 'Noah Chen', 'Leila Hassan'];
const stageName = 'RIXON 26';
const submitted=()=>teams.reduce((n,t)=>n+count(t),0);
function announce(message){clearTimeout(toastTimer);const toast=document.querySelector('#toast');toast.textContent=message;toastTimer=setTimeout(()=>toast.textContent='',2500);}
function hero(t, admin = false) {
  const ballot = t.ballots[judge];
  const scored = ballot.scores.filter(Boolean).length;
  const action = ballot.submitted ? 'View evaluation' : status(ballot) === 'Draft' ? 'Continue evaluation' : 'Evaluate team';
  const sequence = teams.slice(Math.max(0, t.id - 2), t.id + 2).map(pitch =>
    `<span class="${pitch.id === t.id ? 'sequence-now' : ''}">${number(pitch.id)}</span>`
  ).join('');
  const controls = admin
    ? `<button data-stage="-1" ${t.id === 1 ? 'disabled' : ''}>Previous</button>
       <button data-stage="1" ${t.id === teams.length ? 'disabled' : ''}>Next team ${icon('arrow')}</button>`
    : link(action + ' ' + icon('arrow'), 'evaluation/' + t.id) +
      (status(ballot) === 'Draft' ? `<span class="stage-draft">${scored} of ${criteria.length} criteria scored</span>` : '');

  return `<section class="stage" aria-labelledby="stage-title">
    <div class="stage-copy">
      <div class="stage-meta">
        ${badge('Presenting now', 'stage-state dot')}
        <span class="stage-position">Pitch ${number(t.id)} of ${teams.length}</span>
      </div>
      <h2 id="stage-title">${t.name}</h2>
      <p>${t.title}</p>
      <div class="stage-actions">${controls}</div>
    </div>
    <div class="stage-figure" aria-hidden="true">
      <div class="stage-lines"></div><div class="stage-sequence">${sequence}</div>
    </div>
  </section>`;
}

function progressPanel() {
  const ballots = teams.map(t => status(t.ballots[judge]));
  const done = ballots.filter(value => value === 'Submitted').length;
  const draft = ballots.filter(value => value === 'Draft').length;
  const remaining = teams.length - done - draft;
  const segments = [
    ...Array(done).fill('submitted'),
    ...Array(draft).fill('draft'),
    ...Array(remaining).fill('remaining')
  ].map(kind => `<span class="${kind}"></span>`).join('');

  return `<section class="panel" aria-labelledby="progress-title">
    <header class="panel-heading"><h2 id="progress-title">Your judging progress</h2><span class="percent">${pct(done, teams.length)}% submitted</span></header>
    <div class="progress-count"><strong>${done}</strong><span>of ${teams.length} evaluations submitted</span></div>
    <div class="segments" style="--segment-count: ${teams.length}" aria-hidden="true">${segments}</div>
    <ul class="legend" aria-label="Evaluation status breakdown">
      <li><span class="swatch submitted"></span><strong>${done}</strong> Submitted</li>
      <li><span class="swatch draft"></span><strong>${draft}</strong> Draft</li>
      <li><span class="swatch remaining"></span><strong>${remaining}</strong> Not started</li>
    </ul>
  </section>`;
}

function overview() {
  const next = teams.slice(presenting, presenting + 3);
  const recent = teams.filter(t => t.ballots[judge].submitted)
    .sort((a, b) => (b.ballots[judge].time || b.id) - (a.ballots[judge].time || a.id)).slice(0, 3);
  const schedule = next.length
    ? `<ol class="schedule" start="${presenting + 1}">${next.map(t =>
      `<li><span class="order">${number(t.id)}</span><div><strong>${t.name}</strong><small>${t.title}</small></div></li>`
    ).join('')}</ol>`
    : '<p class="pad muted">This is the last scheduled pitch.</p>';
  const recentRows = recent.map(t => [
    `<a class="team-link" href="#evaluation/${t.id}">${t.name}</a><small>${t.title}</small>`,
    t.ballots[judge].time ? 'Just now' : 'Today, ' + (9 + Math.floor(t.id / 6)) + ':' + number(t.id * 7 % 60),
    `<strong>${sum(t.ballots[judge].scores)}</strong><small class="denominator"> / ${judgeMax}</small>`
  ]);

  return heading('Judging desk', 'Follow the pitches and finish your evaluations.', link('View leaderboard', 'leaderboard', 'leaderboard-shortcut')) +
    hero(teams[presenting - 1]) +
    `<div class="overview-grid">
      ${progressPanel()}
      <section class="panel">
        <header class="panel-heading"><h2>Up next</h2><a class="text-link" href="#teams">All teams</a></header>
        ${schedule}
      </section>
    </div>
    <div class="recent">${block('Recent submissions',
      recentRows.length ? table(['Team / project', 'Submitted at', 'Your score'], recentRows) : '<p class="pad muted">Your submitted evaluations will appear here.</p>',
      '<a class="text-link" href="#mine">My evaluations</a>')}</div>`;
}
function filters(type,options){
  return '<div class="filters"><label class="control">Find a team<input id="search" type="search" placeholder="Team name or project"></label><label class="control">'+type+'<select id="filter">'+options.map(o=>'<option>'+o+'</option>').join('')+'</select></label>'+(page==='teams'||page==='mine'?'<label class="control">Sort by<select id="sort"><option>Presentation order</option><option>Your status</option></select></label>':'')+'</div><div class="stack" id="rows"></div>';
}
function directory(){
  return heading(page==='mine'?'My evaluations':'Participating teams',page==='mine'?'Continue a draft or review a submitted ballot.':'Find a pitch, see who has submitted, and open your ballot.')+filters('Your status',['All statuses','Not started','Draft','Submitted']);
}
function sortedRanks(){
  const complete=teams.filter(t=>count(t)===3).sort((a,b)=>total(b)-total(a)||a.id-b.id);
  const scores=[...new Set(complete.map(total))];
  return complete.map(t=>({t,rank:scores.indexOf(total(t))+1,tie:complete.filter(other=>total(other)===total(t)).length>1}));
}
const judgeMax = criteria.length * 5;
const leaderboardMax = judgeMax * judges.length;

function placements(entries) {
  const ranks = [
    [1, '1st place'],
    [2, '2nd place'],
    [3, '3rd place']
  ];
  const podium = ranks.map(([rank, label]) => {
    const group = entries.filter(entry => entry.rank === rank);
    if (!group.length) return '';
    const points = total(group[0].t);
    return `<li class="placement placement-${rank}">
      <div class="placement-label"><span class="place-number" aria-hidden="true">${rank}</span><strong>${label}</strong>${group.length > 1 ? badge('Tie', 'place-tie') : ''}</div>
      <p class="placement-teams">${group.map(({t}) => t.name).join(', ')}</p>
      <div class="placement-score"><strong>${points}</strong><span> / ${leaderboardMax}</span></div>
      <div class="track" aria-hidden="true"><i style="width:${points / leaderboardMax * 100}%"></i></div>
    </li>`;
  }).join('');

  return `<section class="panel placements" aria-labelledby="placements-title">
    <div class="section-head table-title"><h2 id="placements-title">Top placements</h2><small>Combined score out of ${leaderboardMax}</small></div>
    ${podium ? `<ol class="placement-grid">${podium}</ol>` : '<p class="pad muted">The first team will appear here after all judges submit its ballots.</p>'}
  </section>`;
}

function leaderboard() {
  const entries = sortedRanks();
  const received = submitted();
  const expected = teams.length * judges.length;
  const progress = pct(received, expected);
  const filters = [['all', 'All teams', teams.length], ['ranked', 'Ranked', entries.length], ['awaiting', 'Awaiting', teams.length - entries.length]];
  return heading(
    'Live leaderboard',
    'Teams enter the rankings when all three judges submit a ballot.',
    `<div class="inline">${badge(closed ? 'Final standings' : 'Provisional standings', closed ? 'good' : 'violet')}
      <button type="button" id="jump-standings">View standings</button></div>`
  ) + `<section class="panel leaderboard-metrics" aria-label="Judging progress">
    <div><span>Participating teams</span><strong>${teams.length}</strong></div>
    <div><span>Ranked teams</span><strong>${entries.length}</strong></div>
    <div><span>Pending ballots</span><strong>${expected - received}</strong></div>
    <div class="leaderboard-progress"><span>Ballots submitted</span>
      <div class="progress-value"><strong>${received}<small> / ${expected}</small></strong><b>${progress}%</b></div>
      <progress aria-label="Ballots submitted" value="${received}" max="${expected}"></progress>
    </div>
  </section>
  ${placements(entries)}
  <section class="panel leaderboard-standings" aria-labelledby="standings-title">
    <header class="standings-header">
      <div><h2 id="standings-title" tabindex="-1">Standings</h2><p id="standings-count" class="muted" role="status"></p></div>
      <div class="standings-filters" role="group" aria-label="Filter standings">
        ${filters.map(([key, label, amount]) =>
          `<button type="button" data-standing-filter="${key}" aria-pressed="${key === 'all'}">${label} <span>${amount}</span></button>`
        ).join('')}
      </div>
      <label class="control standings-search">Search teams
        <input id="search" type="search" placeholder="Name, project or number" autocomplete="off">
      </label>
    </header>
    <div id="rows"></div>
  </section>`;
}

function scoreForViewer(t, slot) {
  const ballot = t.ballots[slot];
  if (!ballot.submitted) return 'Pending';
  return slot === judge || t.ballots[judge].submitted ? sum(ballot.scores) : 'Hidden';
}

function standingsTable(title, entries) {
  if (!entries.length) return '';
  const judgeLabels = judges.map((_, slot) => slot === judge ? 'You' : 'Judge ' + (slot + 1));
  const rows = entries.map(({t, rank, tie}) => {
    const scores = judgeLabels.map((label, slot) => [label, scoreForViewer(t, slot)]);
    const ballotCount = count(t);
    return `<tr>
      <td>${rank ? `<span class="table-rank ${rank <= 3 ? 'rank-' + rank : ''}">${rank}</span>` : '<span class="muted" aria-label="Unranked">–</span>'}</td>
      <th scope="row" class="standing-team">
        <div class="standing-name"><strong>${t.name}</strong>${tie ? badge('Tie', 'violet') : ''}</div>
        <small>${t.title}</small>
        <details class="standing-breakdown"><summary>Judge scores</summary>
          <dl>${scores.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
              <div><dt>Ballots submitted</dt><dd>${ballotCount} / ${judges.length}</dd></div>
          </dl>
        </details>
      </th>
      ${scores.map(([, value]) => `<td class="standing-judge ${typeof value === 'string' ? 'muted' : ''}">${value}</td>`).join('')}
      <td class="standing-total">${rank ? `<strong>${total(t)}</strong><span> / ${leaderboardMax}</span><small>${(total(t) / leaderboardMax * 100).toFixed(2)}%</small>` : '<span class="muted" aria-label="No combined score yet">–</span>'}</td>
      <td class="standing-ballots">${ballotCount} / ${judges.length}<small>submitted</small></td>
    </tr>`;
  });
  return `<section class="standings-group">
    <h3>${title} <span>${entries.length}</span></h3>
    <table aria-label="${title}">
      <thead><tr><th scope="col">Rank</th><th scope="col">Team</th>
        ${judgeLabels.map(label => `<th scope="col" class="standing-judge">${label}</th>`).join('')}
        <th scope="col" class="standing-total">Total score</th><th scope="col" class="standing-ballots">Ballots</th>
      </tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>
  </section>`;
}

function refreshLeaderboard(matches, area) {
  const filter = document.querySelector('[data-standing-filter][aria-pressed="true"]').dataset.standingFilter;
  const ranked = filter === 'awaiting' ? [] : sortedRanks().filter(entry => matches(entry.t));
  const awaiting = filter === 'ranked' ? [] : teams.filter(t => count(t) < judges.length && matches(t));
  const visible = ranked.length + awaiting.length;
  document.querySelector('#standings-count').textContent = `Showing ${visible} of ${teams.length} teams`;

  if (!visible) {
    area.innerHTML = '<div class="standings-empty"><h3>No teams found</h3><p>Try a different search or show all teams.</p><button type="button" id="reset-standings">Reset filters</button></div>';
    return;
  }
  area.innerHTML = standingsTable('Ranked teams', ranked) +
    standingsTable('Awaiting submissions', awaiting.map(t => ({t}))) +
    (awaiting.length ? '<p class="standings-tip">Peer scores for a team appear after you submit your ballot.</p>' : '');
}

function refreshRows(){
  const area = document.querySelector('#rows');
  if (!area) return;
  const q = document.querySelector('#search').value.trim().toLowerCase();
  const matches = t => (t.name + ' ' + t.title + ' ' + number(t.id)).toLowerCase().includes(q);
  if (page === 'leaderboard') {
    refreshLeaderboard(matches, area);
    return;
  }

  const f = document.querySelector('#filter').value;
  const list = teams.filter(t => matches(t) && (page !== 'mine' || status(t.ballots[judge]) !== 'Not started') && (f === 'All statuses' || status(t.ballots[judge]) === f));
  const statuses = ['Not started', 'Draft', 'Submitted'];
  if (document.querySelector('#sort').selectedIndex) {
    list.sort((a, b) => statuses.indexOf(status(a.ballots[judge])) - statuses.indexOf(status(b.ballots[judge])) || a.id - b.id);
  }
  area.innerHTML = list.length
    ? block(list.length + ' ' + (list.length === 1 ? 'team' : 'teams'), table(['Order','Team and project','Your ballot','Panel','Action'],list.map(t=>[number(t.id),'<strong>'+t.name+'</strong><small>'+t.title+'</small>',chip(t.ballots[judge]),count(t)+'/3 submitted',link(t.ballots[judge].submitted?'View ballot':status(t.ballots[judge])==='Draft'?'Continue':'Evaluate','evaluation/'+t.id)])))
    : '<p class="panel pad">No teams match. Try a different name or filter.</p>';
}
function evaluation(){
  const b=team.ballots[judge],locked=b.submitted||closed;
  const rows=criteria.map(([name,desc],k)=>'<div class="criterion"><div><h3 id="c'+k+'">'+name+'</h3><p>'+desc+'</p></div><div class="choices" role="radiogroup" aria-labelledby="c'+k+'">'+scale.map((word,i)=>'<label><input type="radio" data-criterion="'+k+'" name="score'+k+'" value="'+(i+1)+'" aria-label="'+(i+1)+' '+word+'" '+(b.scores[k]===i+1?'checked ':'')+(locked?'disabled':'')+'>'+ (i+1)+'</label>').join('')+'</div></div>').join('');
  return '<div><a class="text-link" href="#teams">← All teams</a></div><div class="evaluation-heading">'+heading(team.name,team.title,badge('Pitch '+number(team.id)+(team.id===presenting?' · On stage':''),'violet'))+'</div>'+(team.id===9?'<section class="panel pad stack"><p>Nova uses passenger demand and vehicle locations to coordinate campus shuttle routes.</p><div class="meta"><span>Lead · Amina Qureshi</span><span>Members · Omar Shah, Sana Noor</span><span>Northbridge University</span></div></section>':'')+'<div class="mini-status"></div><div class="score-layout"><section class="panel"><div class="table-title"><h2>Score the pitch</h2><p class="muted small">Choose one score per criterion.</p></div><div class="scale">'+scale.map((w,i)=>'<span><b>'+(i+1)+'</b> '+w+'</span>').join('')+'</div>'+rows+'<div class="pad"><label class="control">Private remarks (optional)<textarea id="remarks" rows="2" '+(locked?'readonly':'')+'>'+esc(b.comment)+'</textarea></label></div></section><aside class="summary panel pad" id="summary"></aside></div>';
}
function scoreChart(scores){
  const labels=['Market','Buyer','Value','Revenue','Moat','GTM','TAM','Originality','Pitch','Q&A'];
  return '<figure class="score-chart"><figcaption>Scores by criterion</figcaption><div class="score-columns">'+scores.map((v,i)=>'<button type="button" data-jump="'+i+'" aria-label="'+criteria[i][0]+', '+(v?v+' of 5':'unscored')+'"><b>'+(v||'–')+'</b><span class="column"><i style="height:'+v*20+'%"></i></span><small>'+labels[i]+'</small></button>').join('')+'</div></figure>';
}
function updateSummary(){
  const b=team.ballots[judge],n=b.scores.filter(Boolean).length,points=sum(b.scores);
  const target=document.querySelector('#summary'),next=teams.find(t=>t.id>team.id&&!t.ballots[judge].submitted);
  document.querySelector('.mini-status').innerHTML='<span>'+n+'/'+criteria.length+' scored</span><b>'+points+'/'+judgeMax+' points</b>'+chip(b);
  target.innerHTML='<h2>Your ballot</h2><div><b class="value">'+points+' <span>/ '+judgeMax+' points</span></b><progress aria-label="Criteria scored" value="'+n+'" max="'+criteria.length+'"></progress><small>'+n+' of '+criteria.length+' scored · '+pct(n,criteria.length)+'%</small></div>'+scoreChart(b.scores)+(b.submitted?badge('Submitted · Read-only','good')+(next?link('Evaluate next team','evaluation/'+next.id,'primary'):link('Back to teams','teams')):'<div class="muted small" id="saved" role="status">'+(status(b)==='Draft'?'Draft saved in preview':'New evaluation')+'</div><button class="primary" id="submit" '+(n<criteria.length||closed?'disabled':'')+'>Submit evaluation</button>'+(n<criteria.length?'<small>'+ (criteria.length-n)+' more '+(n===criteria.length-1?'criterion':'criteria')+' to score before submitting.</small>':''));
}
function organizer(){
  const n=submitted();
  return heading('Presentation control','Manage the running order and see which ballots are outstanding.',badge(closed?'Completed':'Judging in progress','good'))+hero(teams[presenting-1],true)+'<label class="control">Select the presenting team<select id="presenter">'+teams.map(t=>'<option value="'+t.id+'" '+(t.id===presenting?'selected':'')+'>'+number(t.id)+' · '+t.name+'</option>').join('')+'</select></label><div class="pairs"><section class="panel pad stack"><h2>Submissions by judge</h2><div class="bars">'+[0,1,2].map(j=>{const k=teams.filter(t=>t.ballots[j].submitted).length;return bar('Judge '+(j+1),k+' / 24',k,24)}).join('')+'</div></section><section class="panel pad stack"><h2>Close judging</h2><strong class="value">'+n+' / 72 ballots</strong><p class="muted">'+(n<72?(72-n)+' submissions are still needed. Find the missing ballots below.':'Every team has three submitted ballots.')+'</p><button id="close-event" '+(n<72?'disabled':'')+'>'+(closed?'Reopen judging':'Close judging')+'</button></section></div>'+block('Submission matrix',table(['Team','Judge 1','Judge 2','Judge 3','Submitted'],teams.map(t=>[t.name,...t.ballots.map(b=>chip(b)),count(t)+'/3'])));
}
const setupPages={'manage-teams':'Manage teams',judges:'Manage judges',rubric:'Evaluation parameters',settings:'Competition settings'};
function setupPreview(){
  const intro=heading(setupPages[page],'RIXON 26 · Organizer workspace');
  if(page==='manage-teams')return intro+block('Event roster',table(['Pitch order','Team','Project','Status'],teams.map(t=>[number(t.id),t.name,t.title,badge('Active','good')])),'<small>Roster fixed for this event</small>');
  if(page==='judges')return intro+block('Assigned panel',table(['Judge','Account','Submitted ballots'],[0,1,2].map(j=>['Judge '+(j+1),'judge'+(j+1)+'@pitchrank.demo',teams.filter(t=>t.ballots[j].submitted).length+' / 24'])),'<small>3 judges assigned</small>');
  if(page==='rubric')return intro+block('Current rubric',table(['Criterion','Judging prompt','Points'],criteria.map(([name,prompt])=>[name,prompt,'1–5'])),'<small>Equally weighted · Locked during judging</small>');
  return intro+'<section class="panel pad stack"><h2>Event details</h2><div><small>Competition</small><h3>RIXON 26</h3></div><div><small>Session</small><p>'+(closed?'Completed':'Judging in progress')+'</p></div><div><small>Closing rule</small><p>Every team needs three submitted evaluations.</p></div><div>'+link('Manage judging session','organizer','primary')+'</div></section>';
}
function signin(){return '<main class="signin"><div class="panel pad stack">'+brand+'<h1>Sign in</h1><p class="muted">RIXON 26</p><label class="control">Email<input type="email" autocomplete="username"></label><label class="control">Password<input type="password" autocomplete="current-password"></label><button class="primary" data-role="0">Sign in to preview</button><small>Explore a demo role</small><div class="actions">'+[0,1,2,3].map(i=>'<button data-role="'+i+'">'+(i===3?'Organizer':'Judge '+(i+1))+'</button>').join('')+'</div></div></main>';}
function render(){
  clearTimeout(saveTimer);
  const [route,id]=location.hash.slice(1).split('/');
  page=['overview','teams','mine','leaderboard','evaluation','organizer','signin',...Object.keys(setupPages)].includes(route)?route:'overview';
  team=teams.find(t=>t.id===Number(id))||teams[presenting-1];
  if(page==='signin'){app.innerHTML=signin();return;}
  const admin=page==='organizer'||Object.hasOwn(setupPages,page);
  const nav = admin
    ? [['organizer','Presentation control','stage'],['manage-teams','Manage teams','teams'],['judges','Manage judges','desk'],['rubric','Evaluation parameters','ballot'],['settings','Competition settings','event']]
    : [['overview','Overview','desk'],['teams','Teams','teams'],['mine','My evaluations','ballot'],['leaderboard','Leaderboard','rank']];
  const content=Object.hasOwn(setupPages,page)?setupPreview():{overview,teams:directory,mine:directory,evaluation,leaderboard,organizer}[page]();
  const displayName = admin ? 'Event organizer' : judges[judge];
  const initials = admin ? 'EO' : displayName.split(' ').map(name => name[0]).join('');
  const navigation = nav.map(([key, label, k]) => {
    const current = key === page || (page === 'evaluation' && key === 'teams');
    return `<a href="#${key}" ${current ? 'aria-current="page" class="current"' : ''}>${icon(k)}<span>${label}</span></a>`;
  }).join('');
  const roles = [0, 1, 2, 3].map(i =>
    `<option value="${i}" ${(admin ? 3 : judge) === i ? 'selected' : ''}>${i === 3 ? 'Organizer' : 'Judge ' + (i + 1)}</option>`
  ).join('');

  app.innerHTML = `<div class="layout ${admin ? 'organizer' : 'judge'}">
    <aside class="rail">
      ${brand}
      <nav aria-label="Main navigation">${navigation}</nav>
      <div class="rail-foot">
        <div class="rail-profile"><span class="avatar" aria-hidden="true">${initials}</span><div>
          <strong>${displayName}</strong><small>${admin ? 'Competition admin' : 'Judge ' + (judge + 1) + ' of 3'}</small>
        </div></div>
        <a href="#signin">${icon('exit')}Sign out</a>
      </div>
    </aside>
    <div class="workspace">
      <header class="top">
        <div class="eventname">
          <button class="menu" aria-expanded="false" aria-label="Toggle navigation">${icon('menu')}</button>
          <span class="event-icon" aria-hidden="true">R</span><strong>${stageName}</strong>
        </div>
        <div class="identity">
          ${badge(closed ? 'Judging completed' : 'Judging in progress', 'good dot session-status')}
          <select aria-label="Switch preview role" id="role">${roles}</select>
        </div>
      </header>
      <main id="content" tabindex="-1">${content}</main>
    </div>
  </div>`;
  if(page==='evaluation')updateSummary();else refreshRows();
}
function setRole(value){if(value!==3)judge=value;const dest=value===3?'organizer':'overview';if(location.hash==='#'+dest)render();else location.hash=dest;}
function draftFeedback(){
  clearTimeout(saveTimer);const saved=document.querySelector('#saved');
  if(saved){saved.textContent='Saving draft…';saveTimer=setTimeout(()=>{saved.textContent='Draft saved in preview';},450);}
}
document.addEventListener('input',e=>{
  const el=e.target;if(el.id==='search')refreshRows();
  if(el.id==='remarks'){team.ballots[judge].comment=el.value;draftFeedback();}
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='filter'||el.id==='sort')refreshRows();
  if(el.id==='presenter'){presenting=Number(el.value);render();}
  if(el.id==='role')setRole(Number(el.value));
  if(el.hasAttribute('data-criterion')){const b=team.ballots[judge];if(b.submitted||closed)return;b.scores[Number(el.dataset.criterion)]=Number(el.value);updateSummary();draftFeedback();}
});
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');if(!el)return;
  if(el.classList.contains('skip')){e.preventDefault();document.querySelector('main')?.focus();return;}
  if(el.classList.contains('menu'))el.setAttribute('aria-expanded',el.getAttribute('aria-expanded')!=='true');
  if (el.id === 'jump-standings') {
    const heading = document.querySelector('#standings-title');
    heading.scrollIntoView({block: 'start'});
    heading.focus({preventScroll: true});
  }
  if (el.hasAttribute('data-standing-filter') || el.id === 'reset-standings') {
    const reset = el.id === 'reset-standings';
    const selected = reset ? 'all' : el.dataset.standingFilter;
    for (const button of document.querySelectorAll('[data-standing-filter]')) {
      button.setAttribute('aria-pressed', button.dataset.standingFilter === selected);
    }
    if (reset) {
      const search = document.querySelector('#search');
      search.value = '';
      search.focus();
    }
    refreshRows();
  }
  if(el.hasAttribute('data-role'))setRole(Number(el.dataset.role));
  if(el.hasAttribute('data-stage')){presenting=Math.min(teams.length,Math.max(1,presenting+Number(el.dataset.stage)));render();}
  if(el.hasAttribute('data-jump')){
    const idx=el.dataset.jump;
    const row=document.querySelector('#c'+idx);
    row.scrollIntoView({block:'center'});
    const group=row.closest('.criterion');
    (group.querySelector('input:checked:not(:disabled)')||group.querySelector('input:not(:disabled)'))?.focus({preventScroll:true});
  }
  if(el.id==='submit'){const b=team.ballots[judge];if(closed||b.submitted||b.scores.includes(0))return;dialog.returnValue='';document.querySelector('#dialog-copy').textContent=team.name+' will receive '+sum(b.scores)+' of '+judgeMax+' points from you.';dialog.showModal();}
  if(el.id==='close-event'&&submitted()===72){closed=!closed;render();}
});
dialog.addEventListener('close',()=>{if(dialog.returnValue!=='submit'||page!=='evaluation')return;const b=team.ballots[judge];if(closed||b.submitted||b.scores.includes(0))return;b.submitted=true;b.time=Date.now();render();document.querySelector('#summary a')?.focus();announce('Evaluation submitted for '+team.name);});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close('cancel');render();window.scrollTo(0,0);});
render();
