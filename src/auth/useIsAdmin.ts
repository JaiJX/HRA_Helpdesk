import { useUser } from '@clerk/react'

// Admins are Clerk users with { "role": "admin" } in their public metadata
// (set it in the Clerk Dashboard → Users → user → Metadata).
// This only gates the UI; enforce the same check on any future backend.
export function useIsAdmin() {
  const { isLoaded, isSignedIn, user } = useUser()
  return {
    isLoaded,
    isSignedIn: !!isSignedIn,
    isAdmin: !!isSignedIn && user?.publicMetadata?.role === 'admin',
  }
}
