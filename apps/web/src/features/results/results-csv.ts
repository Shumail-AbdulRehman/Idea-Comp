import type { Results } from '@pitchrank/contracts/results'

function csvCell(value: string | number) {
  if (typeof value === 'number') return String(value)
  // A quoted value can still be evaluated as a formula by a spreadsheet.
  const text = /^\s*[=+\-@＝＋－＠]/u.test(value) || /^[\t\r\n]/.test(value) ? "'" + value : value
  return '"' + text.replaceAll('"', '""') + '"'
}

export function judgeScores(panel: Results['panel'], team: Results['teams'][number]) {
  const totals = new Map(team.judgeTotals.map(({ judgeId, total }) => [judgeId, total]))
  return panel.map(judge => totals.get(judge.id))
}

export function resultsCsv({ panel, teams }: Results) {
  const rows = [
    ['Rank', 'Pitch', 'Team', 'Project', ...panel.map(judge => judge.name), 'Total', 'Avg / judge', 'Percentage'],
    ...teams.map(team => [
      team.rank, team.pitchOrder, team.name, team.project, ...judgeScores(panel, team), team.total, team.average.toFixed(1), team.percentage.toFixed(1),
    ]),
  ]
  return rows.map(row => row.map(cell => csvCell(cell ?? '')).join(',')).join('\r\n') + '\r\n'
}

export function resultsCsvFilename(event: string) {
  const eventName = event.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/(^-+|-+$)/g, '')
  return eventName ? eventName + '-results.csv' : 'results.csv'
}

export function downloadResultsCsv(results: Results) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', resultsCsv(results)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = resultsCsvFilename(results.name)
  document.body.append(link)
  link.click()
  link.remove()
  requestAnimationFrame(() => URL.revokeObjectURL(url))
}
