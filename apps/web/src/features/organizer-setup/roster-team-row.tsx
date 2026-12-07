import { Ellipsis } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Setup } from '@pitchrank/contracts/configuration'
import { Badge } from '../../shared/ui/badge'
import { Menu } from '../../shared/ui/menu'

export function RosterProgress({ value, max, label }: { value: number; max: number; label: string }) {
  return <div className="pr-roster-progress">
    <span>{value}/{max}</span>
    <progress aria-label={label} aria-valuetext={`${value} of ${max}`} value={value} max={max || 1} />
  </div>
}

export function TeamEntry({ team, href, editable, judging, onStage, panelSize, onEdit, onToggle, onDelete }: {
  team: Setup['teams'][number]
  href: string
  editable: boolean
  judging: boolean
  onStage: boolean
  panelSize: number
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}) {
  const submitted = team.submittedBallots ?? 0
  const memberCount = team.registration?.teamSize
    ?? team.members.length + Number(Boolean(team.teamLead && !team.members.some(member => member.name === team.teamLead)))
  return <tr role="row" className="pr-team-roster-row" aria-label={team.name} data-inactive={!team.active || undefined}>
    <td role="cell" className="pr-roster-order"><span className="pr-roster-pitch">{String(team.pitchOrder).padStart(2, '0')}</span></td>
    <th role="rowheader" scope="row" className="pr-roster-team">
      <Link to={href} aria-label={team.name}>{team.name}</Link>
      <small>{[team.registrationEntryId, team.project !== team.name && team.project].filter(Boolean).join(' · ')}</small>
    </th>
    <td role="cell" className="pr-roster-secondary">{team.registration?.track || '—'}</td>
    <td role="cell" className="pr-roster-secondary pr-roster-numeric">{memberCount}</td>
    {judging && <td role="cell" className="pr-roster-secondary">
      {team.active ? <RosterProgress value={submitted} max={panelSize} label={`Ballots for ${team.name}`} /> : '—'}
    </td>}
    <td role="cell" className="pr-roster-status">{onStage ? <Badge tone="live" dot>On stage</Badge>
      : team.active ? <small>Active</small> : <Badge>Inactive</Badge>}</td>
    {editable && <td role="cell" className="pr-roster-action-cell">
      <Menu align="end" trigger={<Ellipsis size={18} aria-hidden="true" />}
        triggerProps={{ 'aria-label': 'Actions for ' + team.name, variant: 'quiet', className: 'pr-roster-icon' }}
        items={[
          { id: 'edit', label: 'Edit', onSelect: onEdit },
          { id: 'active', label: team.active ? 'Deactivate' : 'Activate', onSelect: onToggle },
          { id: 'delete', label: 'Delete', onSelect: onDelete, danger: true, separator: true,
            disabledReason: submitted > 0 ? 'Has submitted ballots.' : undefined },
        ]} />
    </td>}
  </tr>
}
