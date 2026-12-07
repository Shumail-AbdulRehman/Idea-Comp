import { useId, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './run-of-show.css'

const stateLabels = {
  complete: 'All ballots in',
  partial: 'Ballots missing',
  onstage: 'On stage',
  upcoming: 'Not pitched',
  inactive: 'Inactive',
  scored: 'Scored',
  owed: 'Owed',
}

type State = keyof typeof stateLabels

export type RunOfShowTeam = {
  pitchOrder: number
  label: string
  href: string
  accessibleName: string
} & (
  | { state: 'partial'; fraction: number }
  | { state: 'scored'; score?: number }
  | { state: Exclude<State, 'partial' | 'scored'> }
)

export function pitchLabel(order: number) {
  return String(order).padStart(2, '0')
}

export function RunOfShow({ teams, summary }: { teams: readonly RunOfShowTeam[]; summary: string }) {
  const headingId = useId()
  const track = useRef<HTMLOListElement>(null)
  const onStage = useRef<HTMLLIElement>(null)
  const stageOrder = teams.find(team => team.state === 'onstage')?.pitchOrder
  const statesPresent = new Set(teams.map(team => team.state))

  useLayoutEffect(() => {
    const strip = track.current
    const pitch = onStage.current
    if (!strip || !pitch || typeof window.matchMedia !== 'function') return

    const phones = window.matchMedia('(max-width: 640px)')
    function revealPitch() {
      if (!phones.matches || !strip || !pitch) return
      const left = pitch.offsetLeft - strip.scrollLeft
      const right = left + pitch.offsetWidth
      if (left < 0) strip.scrollLeft += left
      if (right > strip.clientWidth) strip.scrollLeft += right - strip.clientWidth
    }
    revealPitch()
    phones.addEventListener('change', revealPitch)
    return () => phones.removeEventListener('change', revealPitch)
  }, [stageOrder, teams.length])

  return <section className="pr-show" aria-labelledby={headingId}>
    <header className="pr-show-heading">
      <h2 id={headingId}>Run of show</h2>
      <p>{summary}</p>
    </header>
    {teams.length > 0 && <>
      <ol className="pr-show-track" aria-label="Teams in pitch order" ref={track}>
        {teams.map(team => (
          <li key={team.pitchOrder} ref={team.state === 'onstage' ? onStage : undefined} data-state={team.state}>
            <Link to={team.href} aria-label={team.accessibleName} aria-current={team.state === 'onstage' ? 'step' : undefined}>
              <span className="pr-show-tile">
                {team.state === 'partial' && <span
                  className="pr-show-fill" aria-hidden="true" style={{ height: `${team.fraction * 100}%` }}
                />}
                <strong>{pitchLabel(team.pitchOrder)}</strong>
                <span className="pr-show-label">{team.label}</span>
                {team.state === 'scored' && team.score !== undefined && <span className="pr-show-score">{team.score}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <ul className="pr-show-legend" aria-label="Run of show legend">
        {Object.entries(stateLabels).map(([state, label]) => statesPresent.has(state as State) && (
          <li key={state}><span aria-hidden="true" data-state={state} />{label}</li>
        ))}
      </ul>
    </>}
  </section>
}
