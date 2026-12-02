import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { applicationRoutes } from './app/router'
import './shared/styles/globals.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

const queries = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } })

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queries}><RouterProvider router={createBrowserRouter(applicationRoutes)} /></QueryClientProvider>
  </StrictMode>,
)
