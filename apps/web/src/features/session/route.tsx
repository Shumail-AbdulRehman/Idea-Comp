import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { SignIn } from './sign-in'

export const routes: RouteObject[] = [
  { path: '/sign-in', element: <SignIn /> },
  { path: '/', element: <Navigate to="/sign-in" replace /> },
]
