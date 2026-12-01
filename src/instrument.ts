// Imported first in main.tsx so Sentry is running before the app renders.
import { useEffect } from 'react'
import * as Sentry from '@sentry/react'
import { createRoutesFromChildren, matchRoutes, useLocation, useNavigationType } from 'react-router-dom'

// The Express server serves the API under /api: same origin in production builds, port 3000 in dev.
const API = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api')

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  release: import.meta.env.VITE_SENTRY_RELEASE,
  integrations: [
    // Page loads and navigations, named after React Router routes.
    Sentry.reactRouterV7BrowserTracingIntegration({
      useEffect,
      useLocation,
      useNavigationType,
      createRoutesFromChildren,
      matchRoutes,
    }),
    Sentry.replayIntegration(),
  ],
  // Every trace locally so you can see them; 10% in production.
  tracesSampleRate: import.meta.env.DEV ? 1.0 : 0.1,
  // Adds trace headers to API calls so frontend and server traces join up.
  tracePropagationTargets: [/^\//, API],
  // Replay 10% of sessions, and every session that hits an error.
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
})

// TEMPORARY: open any page with ?sentry-test-error to prove errors reach Sentry. Remove once verified.
if (new URLSearchParams(location.search).has('sentry-test-error')) {
  setTimeout(() => {
    throw new Error(`Sentry test error (frontend) ${Date.now()}`)
  })
}
