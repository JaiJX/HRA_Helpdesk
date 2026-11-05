import { SignIn } from '@clerk/react'
import { useLocation } from 'react-router-dom'

export default function LoginPage() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div>
        <SignIn routing="path" path="/login" fallbackRedirectUrl={from} />
      </div>
    </main>
  )
}
