/* Demo data for the r5 prototype. Realistic, fictional. */
window.PR = (function () {
  const judges = [
    { id: 'j1', name: 'Engr. Humaira Sajjad', short: 'HS', loginId: 'PR-1A7C3E90D21B', paused: false },
    { id: 'j2', name: 'Ahmad Hassan', short: 'AH', loginId: 'PR-5B2E8F41C067', paused: false },
    { id: 'j3', name: 'Waheed Muhammad', short: 'WM', loginId: 'PR-9D04B7E2A5C3', paused: false },
    { id: 'j4', name: 'Lina Chen', short: 'LC', loginId: 'PR-7C1D90A2F926', paused: false },
    { id: 'j5', name: 'Omar Ruiz', short: 'OR', loginId: 'PR-0B55E31A6F9B', paused: false },
    { id: 'j6', name: 'Tess Morgan', short: 'TM', loginId: 'PR-91AA02C4FF69', paused: true },
    { id: 'j7', name: 'Farah Ito', short: 'FI', loginId: 'PR-5E2B7D11084C', paused: false },
    { id: 'j8', name: 'Nikhil Shah', short: 'NS', loginId: 'PR-C3F0E6B94A78', paused: false },
  ]

  const teamRows = [
    ['Ledgerly', 'Invoice reconciliation for SME distributors', 'Fintech', 4],
    ['Nimbus Clinic', 'Appointment triage for outpatient clinics', 'Health', 3],
    ['FieldSense', 'Soil moisture alerts for smallholder farms', 'Agritech', 4],
    ['Tutorly', 'Exam-prep scheduling for O and A level tutors', 'Edtech', 2],
    ['Quarry', 'Procurement quotes for construction contractors', 'B2B SaaS', 3],
    ['Parcelpath', 'Last-mile route batching for courier riders', 'Logistics', 4],
    ['Helix Labs', 'Lab sample tracking for diagnostic chains', 'Health', 3],
    ['Ortus', 'Shift planning for retail store managers', 'B2B SaaS', 2],
    ['Kiln', 'Order books for home bakers and caterers', 'Marketplace', 3],
    ['Rentwise', 'Rent collection for small landlords', 'Proptech', 4],
    ['Stitchline', 'Production tracking for garment workshops', 'Manufacturing', 3],
    ['Medrel', 'Prescription refills for chronic patients', 'Health', 4],
    ['CivicDesk', 'Complaint routing for municipal offices', 'Govtech', 3],
    ['Haulr', 'Load matching for independent truckers', 'Logistics', 4],
    ['Pocketbook', 'Expense splitting for student hostels', 'Fintech', 2],
    ['Campusly', 'Society event ticketing for universities', 'Edtech', 3],
    ['Clearqueue', 'Virtual queues for bank branches', 'Fintech', 4],
    ['Verdant', 'Water-use audits for textile dye units', 'Climate', 3],
    ['Lexi', 'Contract clause search for small law firms', 'Legaltech', 2],
    ['ShipLane', 'Freight booking for small exporters', 'Logistics', 3],
  ]

  const ON_STAGE = 13
  // ballots[team pitch][judge index] -> 'in' | 'owed' | 'none'
  const missing = { '9:1': 1, '12:1': 1, '4:2': 1, '12:2': 1, '11:5': 1, '12:5': 1 }
  const teams = teamRows.map(([name, project, track, size], i) => {
    const pitch = i + 1
    const active = name !== 'Pocketbook'
    const ballots = judges.map((j, ji) => {
      if (!active) return 'none'
      if (pitch >= ON_STAGE) return 'none'
      if (ji >= 3 && pitch < 4) return missing[pitch + ':' + ji] ? 'owed' : 'in'
      return missing[pitch + ':' + ji] ? 'owed' : 'in'
    })
    return {
      id: 't' + pitch, pitch, name, project, track, size, active,
      entry: 'RX-' + (101 + i * 3),
      lead: ['Ayesha Khan', 'Bilal Ahmed', 'Sana Iqbal', 'Hamza Raza', 'Zainab Ali', 'Usman Tariq'][i % 6],
      ballots,
    }
  })

  const criteria = [
    ['Problem and beachhead market', 'Customer friction, a narrow first segment, pain point clarity'],
    ['End user vs economic buyer', 'Who operates the product and who holds the budget'],
    ['Quantified value proposition', 'As-is vs possible state: time, cost, efficiency gains'],
    ['Business and revenue model', 'How it makes money; "free" or ads-only does not count'],
    ['Capability and defensible moat', 'What competitors cannot easily copy'],
    ['Go-to-market strategy', 'Acquisition channels, onboarding path, cost to acquire'],
    ['Scalability and market size', 'Growth beyond the first segment'],
    ['Commercial originality', 'Novelty against today\'s alternatives'],
    ['Pitch delivery and timing', 'Narrative, visuals, 5–7 minute limit'],
    ['Team and execution', 'Can this team ship what they pitched?'],
  ].map(([name, description], i) => ({ id: 'c' + (i + 1), n: i + 1, name, description, max: 5 }))

  const events = [
    { id: 'rixon27', name: 'RIXON 27', edition: 'Software entry', stage: 'judging', current: true, teams: 20, active: 19, judges: 8, criteria: 10, date: 'Started today, 09:12' },
    { id: 'health', name: 'Health-Tech Sprint', edition: 'Spring cohort', stage: 'setup', current: false, teams: 6, active: 6, judges: 0, criteria: 10, date: 'Created 19 Nov 2026' },
    { id: 'rixon26', name: 'RIXON 26', edition: 'Software entry', stage: 'closed', current: false, teams: 23, active: 23, judges: 3, criteria: 10, date: 'Closed 3 Dec 2026', winner: 'FieldSense' },
    { id: 'climate', name: 'Climate Tech Finals', edition: 'Prototype track', stage: 'closed', current: false, teams: 4, active: 4, judges: 7, criteria: 5, date: 'Closed 5 Dec 2026', winner: 'Verdant' },
  ]

  // final results for the closed event
  const results = [
    ['FieldSense', 'Soil moisture alerts for smallholder farms', [45, 44, 46]],
    ['Ledgerly', 'Invoice reconciliation for SME distributors', [44, 43, 45]],
    ['Medrel', 'Prescription refills for chronic patients', [43, 44, 41]],
    ['Haulr', 'Load matching for independent truckers', [41, 42, 40]],
    ['Clearqueue', 'Virtual queues for bank branches', [40, 39, 41]],
    ['Parcelpath', 'Last-mile route batching for courier riders', [38, 40, 39]],
    ['Kiln', 'Order books for home bakers and caterers', [37, 39, 38]],
    ['Tutorly', 'Exam-prep scheduling for O and A level tutors', [36, 37, 37]],
    ['Nimbus Clinic', 'Appointment triage for outpatient clinics', [35, 36, 36]],
    ['Quarry', 'Procurement quotes for construction contractors', [33, 35, 34]],
  ].map(([name, project, scores], i) => ({ name, project, scores, total: scores.reduce((a, b) => a + b, 0) }))

  const myScores = { 1: 42, 2: 38, 3: 47, 4: 35, 5: 40, 6: 44, 7: 39, 8: 33, 10: 41, 11: 37 }

  const brief = {
    problem: 'Municipal complaint desks receive 3,000+ paper and WhatsApp complaints a month. 40% reach the wrong department and wait an average of 11 days before anyone acts.',
    solution: 'CivicDesk reads each complaint, tags its location and type, and routes it to the right department queue with an SLA timer the citizen can follow by SMS.',
    customer: 'Town municipal administrations (economic buyer: Chief Officer). Desk clerks and department heads use it daily.',
    revenue: 'Annual licence per town, PKR 1.8M, priced by population band. Optional SMS bundle billed per message.',
    traction: 'Pilot with Rawalpindi Cantonment Board since September: 1,240 complaints routed, median response down from 11 to 4 days.',
    members: [
      ['Zainab Ali', 'Lead · BS Software Engineering, 7th', '52101'],
      ['Haris Mehmood', 'BS Computer Science, 7th', '52147'],
      ['Mahnoor Shah', 'BS Software Engineering, 5th', '53019'],
    ],
  }

  return { judges, teams, criteria, events, results, myScores, brief, ON_STAGE, me: judges[1] }
})()
