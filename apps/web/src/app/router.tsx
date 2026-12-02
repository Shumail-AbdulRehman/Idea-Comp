import { Link, Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'

interface FeatureRouteModule {
  routes: RouteObject[]
}

function UnavailableRoute() {
  return (
    <main className="unavailable-route">
      <h1>Page unavailable</h1>
      <p>Check the address or return to PitchRank.</p>
      <Link to="/">Back to PitchRank</Link>
    </main>
  )
}

export function composeRoutes(modules: FeatureRouteModule[]): RouteObject[] {
  const routes = modules.flatMap(module => module.routes)
  if (!routes.some(route => route.path === '/')) {
    routes.push({ path: '/', element: routes.some(route => route.path === '/sign-in')
      ? <Navigate to="/sign-in" replace />
      : <UnavailableRoute /> })
  }
  return [...routes, { path: '*', element: <UnavailableRoute /> }]
}

const featureRoutes = import.meta.glob<FeatureRouteModule>('../features/*/route.tsx', { eager: true })
export const applicationRoutes = composeRoutes(Object.values(featureRoutes))
