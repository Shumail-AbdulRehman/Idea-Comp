// Sample data for the design review. Team names and projects are synthetic.
window.PR = (() => {
  const rubric = [
    ['Problem & Beachhead Market Specificity', 'Customer friction, homogeneous target segment, pain point clarity'],
    ['End User vs. Economic Buyer Profile', 'Distinction between software operator (User) & budget holder (Buyer)'],
    ['Quantified Value Proposition (As-Is vs. Possible State)', 'As-Is vs. Possible State gains (measurable time, cost, efficiency ROI)'],
    ['Sustainable Business & Revenue Model', "Monetization mechanics (SaaS, fee); disqualifies 'free' or 'ads-only'"],
    ['Core Capability & Defensible Moat', 'Unfair technical/workflow secret sauce non-replicable by competitors'],
    ['Go-To-Market (GTM) & Customer Acquisition Strategy', 'Acquisition channel feasibility, onboarding path, sales cost efficiency'],
    ['Market Scalability & TAM Potential', 'Total Addressable Market growth, expansion beyond beachhead segment'],
    ['Commercial Innovation & Market Originality', 'Novelty vs. status-quo alternatives, commercial viability of concept'],
    ['Pitch Delivery & Time Management (5–7 Mins)', 'Pacing, visual narrative quality, adherence to 5–7 min pitch limit'],
    ['Live Q&A Defense & Commercial Ownership', 'Depth of domain mastery, team confidence, defense during judge Q&A'],
  ]
  const scale = ['Poor', 'Below average', 'Average', 'Good', 'Excellent']

  const teams = [
    ['Ledgerly', 'Invoice reconciliation for SME distributors', 'Ayesha Tariq'],
    ['Nimbus Clinic', 'Appointment triage for outpatient clinics', 'Hamza Qureshi'],
    ['FieldSense', 'Soil moisture alerts for smallholder farms', 'Mariam Javed'],
    ['Tutorly', 'Exam-prep scheduling for O and A level tutors', 'Bilal Ahmed'],
    ['Quarry', 'Procurement quotes for construction contractors', 'Sana Malik'],
    ['Parcelpath', 'Last-mile route batching for courier riders', 'Usman Raza'],
    ['Helix Labs', 'Lab report digitisation for diagnostic centres', 'Zainab Hussain'],
    ['Ortus', 'Shift rostering for hospital nursing wards', 'Fahad Iqbal'],
    ['Kiln', 'Inventory forecasting for ceramics retailers', 'Hira Shah'],
    ['Rentwise', 'Tenant screening for property managers', 'Ali Haider'],
    ['Stitchline', 'Order tracking for garment workshops', 'Noor Fatima'],
    ['Medrel', 'Expiry alerts for pharmacy stock', 'Saad Khan'],
    ['CivicDesk', 'Complaint routing for municipal offices', 'Iqra Nadeem'],
    ['Haulr', 'Freight load matching for truck owners', 'Hassan Ali'],
    ['Pocketbook', 'Bookkeeping for home bakers', 'Amna Zafar'],
    ['Campusly', 'Hostel maintenance requests for universities', 'Daniyal Asif'],
    ['Brightwire', 'Energy audits for textile mills', 'Rabia Anwar'],
    ['Clearqueue', 'Branch queue booking for banks', 'Owais Siddiqui'],
    ['Verdant', 'B2B ordering for plant nurseries', 'Maham Rizvi'],
    ['Lexi', 'Contract clause review for law firms', 'Talha Mirza'],
  ].map(([name, project, lead], index) => ({
    id: 't' + (index + 1), pitch: index + 1, name, project, lead,
    entry: 'RX-' + String(104 + index * 3), track: 'Software', size: 2 + (index % 3),
  }))

  const judges = [
    { id: 'j1', name: 'Engr. Humaira Sajjad', short: 'Humaira', seat: 1, loginId: 'PR-7C41A09E2B3D' },
    { id: 'j2', name: 'Ahmad Hassan', short: 'Ahmad', seat: 2, loginId: 'PR-19D0E6F4A781' },
    { id: 'j3', name: 'Waheed Muhammad', short: 'Waheed', seat: 3, loginId: 'PR-B5E2C873D0F6' },
  ]

  // Deterministic pseudo-random scores so every reload shows the same event.
  let seed = 2026
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const strength = teams.map(() => 2.6 + rand() * 1.9)
  const ballotFor = team => rubric.map(() => Math.max(1, Math.min(5, Math.round(strength[team.pitch - 1] + (rand() - 0.5) * 2))))

  const final = {}
  for (const team of teams) final[team.id] = { j1: ballotFor(team), j2: ballotFor(team), j3: ballotFor(team) }
  final.t8 = structuredClone(final.t5) // a tie the leaderboard must explain

  // Mid-event state: pitch 13 on stage.
  const submitted = {
    j1: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12],
    j2: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    j3: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11],
  }
  const minute = 60_000
  const base = new Date(); base.setHours(14, 6, 0, 0)
  const submittedAt = (pitch) => new Date(base.getTime() - (13 - pitch) * 9 * minute + 3 * minute)

  const live = {
    event: 'RIXON 26', edition: 'Software entry', status: 'JUDGING',
    onStage: 13, onStageSince: new Date(Date.now() - (4 * 60 + 12) * 1000),
    viewer: 'j1',
  }

  const sum = scores => scores.reduce((a, b) => a + b, 0)
  function ballot(judgeId, team, state = 'live') {
    if (state === 'final' || submitted[judgeId].includes(team.pitch)) return final[team.id][judgeId]
    return null
  }
  function standings(state = 'live') {
    const rows = teams.map(team => {
      const scores = judges.map(judge => ({ judge, ballot: ballot(judge.id, team, state) }))
      const count = scores.filter(entry => entry.ballot).length
      const total = count === 3 ? scores.reduce((acc, entry) => acc + sum(entry.ballot), 0) : null
      return { team, scores, count, total }
    })
    const ranked = rows.filter(row => row.total !== null).sort((a, b) => b.total - a.total || a.team.pitch - b.team.pitch)
    let rank = 0, previous = null
    for (const row of ranked) { if (row.total !== previous) rank++; row.rank = rank; previous = row.total }
    const counts = ranked.reduce((map, row) => map.set(row.rank, (map.get(row.rank) ?? 0) + 1), new Map())
    for (const row of ranked) row.tied = counts.get(row.rank) > 1
    return { ranked, awaiting: rows.filter(row => row.total === null) }
  }

  return { rubric, scale, teams, judges, final, submitted, live, submittedAt, sum, ballot, standings, max: rubric.length * 5 }
})()
