import { Navigate, type RouteObject } from 'react-router-dom'
import { JudgeFrame } from '../session/judge-frame'
import { TeamsResource } from './teams'
import { TeamProfileResource } from './profile'
import './teams.css'

export const routes: RouteObject[] = [
  { path: '/judge/teams', element: <JudgeFrame>{session => <TeamsResource userId={session.user.id} />}</JudgeFrame> },
  { path: '/judge/teams/:teamId', element: <JudgeFrame>{session => <TeamProfileResource userId={session.user.id} />}</JudgeFrame> },
  { path: '/judge/evaluations', element: <Navigate to="/judge/teams?filter=scored" replace /> },
]
