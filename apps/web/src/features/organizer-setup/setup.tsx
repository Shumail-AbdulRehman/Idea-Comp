import { useRef, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import type { z } from 'zod'
import type { Setup, csvPreviewSchema } from '@pitchrank/contracts/configuration'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { ApiError } from '../../shared/http/client'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { Segmented } from '../../shared/ui/segmented'
import { TeamDrawer } from './roster-team'
import { TeamEntry } from './roster-team-row'
import { JudgesPage } from './roster-judge'
import { RosterImport } from './roster-import'
import { RosterConfirmation } from './roster-overlays'
import { RosterTracks } from './roster-tracks'

export { RosterImport } from './roster-import'
export type CsvReview = z.infer<typeof csvPreviewSchema>
export type Update = (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<Setup | void>
export type RosterSection = 'teams' | 'judges'

type RosterProps = {
  data: Setup
  section: RosterSection
  teamId?: string
  presentation?: Presentation
  update: Update
  preview(csv: string): Promise<CsvReview>
}

function TeamsPage({ data, teamId, presentation, update, preview }: RosterProps) {
  const [params, setParams] = useSearchParams(teamId ? { team: teamId } : undefined)
  const [search, setSearch] = useState('')
  const [activity, setActivity] = useState<'all' | 'active' | 'inactive'>('all')
  const [adding, setAdding] = useState(false)
  const [managingTracks, setManagingTracks] = useState(false)
  const [editTeam, setEditTeam] = useState<string>()
  const [confirm, setConfirm] = useState<{ id: string; kind: 'active' | 'delete' | 'blocked-delete' }>()
  const searchInput = useRef<HTMLInputElement>(null)
  const status = data.competition.status
  const editable = status !== 'COMPLETED'
  const judging = status === 'JUDGING'
  const activeCount = data.teams.filter(team => team.active).length
  const selectedId = params.get('team')
  const selected = data.teams.find(team => team.id === selectedId)
  const target = data.teams.find(team => team.id === confirm?.id)
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const filtered = data.teams.filter(team => {
    if (activity !== 'all' && team.active !== (activity === 'active')) return false
    const searchable = [team.name, team.project, 'Entry ' + (team.registrationEntryId ?? ''), team.registration?.track].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })
  const used = new Set(data.teams.map(team => team.pitchOrder))
  let nextPitch = 1
  while (used.has(nextPitch) && nextPitch <= 500) nextPitch++
  const add = <Button type="button" size="large" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" />Add team</Button>
  const help = judging ? 'Pitch order runs top to bottom. You can still add or deactivate teams while judging.'
    : editable ? 'Pitch order runs top to bottom. Open a team to see or edit its details.' : 'Read only. This event is closed.'

  function closeDrawer() {
    setAdding(false)
    setEditTeam(undefined)
    if (selectedId) setParams(previous => {
      const updated = new URLSearchParams(previous)
      updated.delete('team')
      return updated
    }, { replace: true })
  }

  return <div className="pr-setup-page">
    <PageHead title="Teams" help={help} action={<div className="pr-setup-head-actions">
      <Button type="button" size="large" variant="secondary" onClick={() => setManagingTracks(true)}>{editable ? 'Manage tracks' : 'View tracks'}</Button>
      {status === 'SETUP' && <RosterImport preview={preview} update={update} />}
      {editable && data.teams.length > 0 && add}
    </div>} />
    {managingTracks && <RosterTracks data={data} update={update} onClose={() => setManagingTracks(false)} />}
    {data.teams.length ? <>
      <div className="pr-team-roster-toolbar">
        <Segmented label="Team status" value={activity} onChange={setActivity} options={[
          { value: 'all', label: 'All ' + data.teams.length },
          { value: 'active', label: 'Active ' + activeCount },
          { value: 'inactive', label: 'Inactive ' + (data.teams.length - activeCount) },
        ]} />
        <label className="pr-field pr-team-search">
          <Search size={16} aria-hidden="true" />
          <input ref={searchInput} type="search" aria-label="Search teams" value={search}
            onChange={event => setSearch(event.target.value)} placeholder="Search name, entry ID or track" />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{filtered.length === data.teams.length
        ? `${filtered.length} ${filtered.length === 1 ? 'team' : 'teams'}`
        : `Showing ${filtered.length} of ${data.teams.length} teams`}</p>
      <Panel padded={false}>
        {filtered.length ? <table role="table" aria-label="Registered teams" className="pr-data-table pr-team-roster-table">
          <thead role="rowgroup"><tr role="row">
            <th scope="col">Pitch</th><th scope="col">Team</th><th scope="col">Track</th>
            <th scope="col" className="pr-roster-numeric">Members</th>
            {judging && <th scope="col">Ballots</th>}<th scope="col">Status</th>
            {editable && <th scope="col"><span className="sr-only">Actions</span></th>}
          </tr></thead>
          <tbody role="rowgroup">{filtered.map(team => <TeamEntry key={team.id} team={team}
            href={'?team=' + encodeURIComponent(team.id)} panelSize={data.judges.length}
            editable={editable} judging={judging} onStage={judging && presentation?.currentTeamId === team.id}
            onEdit={() => { setEditTeam(team.id); setParams({ team: team.id }) }}
            onToggle={() => setConfirm({ id: team.id, kind: 'active' })}
            onDelete={() => setConfirm({ id: team.id, kind: 'delete' })} />)}</tbody>
        </table> : <div className="pr-roster-empty">
          <h2>No matching teams</h2><p>Try a different filter or search.</p>
          <Button type="button" variant="secondary" size="large" onClick={() => {
            setActivity('all')
            setSearch('')
            searchInput.current?.focus()
          }}>Clear filters</Button>
        </div>}
      </Panel>
    </> : <Panel className="pr-roster-empty"><span className="pr-roster-empty-count">0</span>
      <h2>No teams yet</h2><p>{editable ? 'Add a team to start the pitch order.' : 'This event has no team records.'}</p>
      {editable && add}
    </Panel>}
    {(adding && editable || selected) && <TeamDrawer key={selected?.id ?? 'new'} team={selected}
      editable={editable} startEditing={editable && editTeam === selected?.id} nextPitch={nextPitch <= 500 ? nextPitch : undefined}
      tracks={data.competition.tracks} update={update} onClose={closeDrawer} />}
    {selectedId && !selected && <p role="status" className="pr-roster-note">Team unavailable. Check the roster for current entries.</p>}
    {target && confirm && <RosterConfirmation key={confirm.kind} onClose={() => setConfirm(undefined)} action={confirm.kind === 'delete' ? {
      title: `Delete ${target.name}?`, label: 'Delete team', destructive: true,
      message: 'This removes the team and its registration details from the event.',
      blocked: target.submittedBallots ? 'This team has submitted ballots. Deactivate it to keep the scores.' : undefined,
      run: () => update('/teams/' + target.id, 'DELETE'),
      onFailure: error => {
        if (!(error instanceof ApiError) || error.code !== 'TEAM_HAS_SCORES' || !target.active) return false
        setConfirm({ id: target.id, kind: 'blocked-delete' })
        return true
      },
    } : {
      title: `${target.active ? 'Deactivate' : 'Activate'} ${target.name}?`, label: target.active ? 'Deactivate' : 'Activate',
      message: confirm.kind === 'blocked-delete' ? 'This team has submitted ballots. Deactivate it to keep the scores.'
        : target.active ? 'The team leaves the judges’ lists and standings. Scores are kept.' : 'The team returns to the pitch order and judging roster.',
      run: () => update('/teams/' + target.id, 'PATCH', { active: !target.active }),
    }} />}
  </div>
}

export function OrganizerRosterPage(props: RosterProps) {
  return props.section === 'teams' ? <TeamsPage {...props} />
    : <JudgesPage data={props.data} update={props.update} presentation={props.presentation} />
}
