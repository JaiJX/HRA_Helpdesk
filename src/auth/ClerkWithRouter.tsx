import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'
import { useTheme } from '../theme/theme'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const fontFamily = '"Atkinson Hyperlegible Next", ui-sans-serif, system-ui, sans-serif'

// Clerk renders outside our Tailwind tokens, so these mirror the values in src/index.css.
const clerkVariables = {
  light: {
    colorPrimary: '#1d2f9c',
    colorForeground: '#1a1c26',
    colorBackground: '#ffffff',
    fontFamily,
    borderRadius: '6px',
  },
  dark: {
    colorPrimary: '#aab8ff',
    colorPrimaryForeground: '#141831',
    colorForeground: '#eeeee6',
    colorMutedForeground: '#a9afca',
    colorBackground: '#1e2345',
    colorInput: '#141831',
    colorInputForeground: '#eeeee6',
    colorNeutral: '#eeeee6',
    colorDanger: '#ffa3b1',
    fontFamily,
    borderRadius: '6px',
  },
}

// Lets Clerk navigate with react-router instead of full page reloads.
export default function ClerkWithRouter({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const theme = useTheme()

  // Show the problem on screen instead of throwing (which leaves a blank white page).
  if (!PUBLISHABLE_KEY) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', padding: '3rem', maxWidth: 640 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Missing Clerk publishable key</h1>
        <p style={{ marginTop: '0.75rem', lineHeight: 1.6 }}>
          Add <code>VITE_CLERK_PUBLISHABLE_KEY=pk_test_…</code> to <code>.env.local</code> in the
          project root, then restart <code>npm run dev</code>.
        </p>
      </main>
    )
  }

  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      signInUrl="/login"
      // Every sign-in (header modal or /login) ends on /signed-in, which sends admins to /admin.
      signInForceRedirectUrl="/signed-in"
      signUpForceRedirectUrl="/signed-in"
      afterSignOutUrl="/"
      appearance={{ variables: clerkVariables[theme] }}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      {children}
    </ClerkProvider>
  )
}
