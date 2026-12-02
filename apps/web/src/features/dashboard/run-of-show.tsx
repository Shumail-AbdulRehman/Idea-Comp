import { Check } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { JudgeTeams } from '@pitchrank/contracts/teams'

type Team = JudgeTeams['teamSummaries'][number]

const sliceLabels = {
  scored: 'scored',
  owed: 'missed, still open',
  stage: 'on stage',
  later: 'upcoming',
}

export function pitchLabel(order: number) {
  return String(order).padStart(2, '0')
}

export function RunOfShow({ teams, presenterId, owed, progress, basePath }: {
  teams: Team[]
  presenterId?: string
  owed: Team[]
  progress: DashboardData['progress']
  basePath: string
}) {
  const strip = useRef<HTMLOListElement>(null)
  const stage = useRef<HTMLLIElement>(null)
  const owedIds = new Set(owed.map(team => team.id))

  useLayoutEffect(() => {
    const list = strip.current
    const current = stage.current
    if (!list || !current || typeof window.matchMedia !== 'function') return
    const phone = window.matchMedia('(max-width: 640px)')
    function showPresenter() {
      if (list && current && phone.matches) {
        const previousPitchesWidth = Math.max(0, list.clientWidth - current.offsetWidth - 36)
        list.scrollLeft = current.offsetLeft - previousPitchesWidth
      }
    }
    showPresenter()
    phone.addEventListener('change', showPresenter)
    return () => phone.removeEventListener('change', showPresenter)
  }, [presenterId, teams.length])

  return (
    <section aria-labelledby="desk-run-title">
      <div className="pr-desk-run-heading">
        <h2 id="desk-run-title">Run of show</h2>
        <p>{progress.submitted} of {progress.total} scored by you</p>
      </div>
      {teams.length > 0 && (
        <ol ref={strip} className="pr-desk-run-strip" aria-label="Teams in pitch order">
          {teams.map(team => {
            const current = team.id === presenterId
            const state = current ? 'stage' : team.ballotStatus === 'SUBMITTED' ? 'scored' : owedIds.has(team.id) ? 'owed' : 'later'
            const path = state === 'later' ? '/teams/' : '/evaluate/'
            return (
              <li key={team.id} data-state={state} ref={current ? stage : undefined}>
                <Link
                  to={basePath + path + encodeURIComponent(team.id)}
                  aria-label={'Pitch ' + team.pitchOrder + ', ' + team.name + ', ' + sliceLabels[state]}
                  aria-current={current ? 'step' : undefined}
                >
                  <span>{pitchLabel(team.pitchOrder)}</span>
                  {current && <strong>{team.name}</strong>}
                  {state === 'scored' && <Check className="pr-desk-run-mark" size={14} aria-hidden="true" />}
                  {state === 'owed' && <span className="pr-desk-run-mark pr-desk-run-dot" aria-hidden="true" />}
                </Link>
              </li>
            )
          })}
        </ol>
      )}
      <ul className="pr-desk-run-legend" aria-label="Run of show legend">
        <li data-state="scored">Scored</li>
        <li data-state="owed">Missed, still open</li>
        <li data-state="stage">On stage</li>
      </ul>
    </section>
  )
}
