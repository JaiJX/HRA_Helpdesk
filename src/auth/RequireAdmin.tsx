import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useIsAdmin } from './useIsAdmin'

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, isAdmin } = useIsAdmin()
  const location = useLocation()

  if (!isLoaded) return null
  if (!isSignedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!isAdmin) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-16 text-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admins only</h1>
          <p className="mt-2 text-sm text-muted">Your account doesn't have access to this page.</p>
        </div>
      </main>
    )
  }
  return children
}
