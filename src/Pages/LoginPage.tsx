import { SignIn, useAuth } from '@clerk/react'
import { Navigate } from 'react-router-dom'

// Where to go after signing in is set once on ClerkProvider (see ClerkWithRouter).
export default function LoginPage() {
  const { isLoaded, isSignedIn } = useAuth()

  // Already signed in (e.g. opened /login from a bookmark): skip the form.
  if (isLoaded && isSignedIn) return <Navigate to="/signed-in" replace />

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div>
        <SignIn routing="path" path="/login" />
      </div>
    </main>
  )
}
