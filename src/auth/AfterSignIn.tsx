import { Navigate } from 'react-router-dom'
import { useIsAdmin } from './useIsAdmin'

// Clerk sends every completed sign-in here (see ClerkWithRouter).
// Admins land on the admin page; everyone else goes home.
export default function AfterSignIn() {
  const { isLoaded, isSignedIn, isAdmin } = useIsAdmin()

  if (!isLoaded) return null
  if (!isSignedIn) return <Navigate to="/login" replace />
  return <Navigate to={isAdmin ? '/admin' : '/'} replace />
}
