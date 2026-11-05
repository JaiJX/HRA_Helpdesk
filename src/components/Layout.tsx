import { Link, NavLink, Outlet } from 'react-router-dom'
import { Show, SignInButton, UserButton } from '@clerk/react'
import { useIsAdmin } from '../auth/useIsAdmin'
import { toggleTheme, useTheme } from '../theme/theme'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-[0.95rem] underline-offset-[6px] decoration-2 hover:text-pen hover:underline ${
    isActive ? 'text-ink underline decoration-pen' : 'text-muted'
  }`

export default function Layout() {
  const { isAdmin } = useIsAdmin()
  const theme = useTheme()

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:bg-canary focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-5">
          <Link to="/" className="flex items-baseline gap-2 text-ink">
            <span className="text-lg font-extrabold tracking-tight">HRA</span>
            <span className="text-lg text-muted">Help desk</span>
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <NavLink to="/articles" className={navLinkClass}>Articles</NavLink>
            <a href="/#support" className="text-[0.95rem] text-muted underline-offset-[6px] decoration-2 hover:text-pen hover:underline">
              Contact support
            </a>
            {isAdmin && <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>}
            <button
              type="button"
              onClick={toggleTheme}
              className="cursor-pointer text-[0.95rem] text-muted underline-offset-[6px] decoration-2 hover:text-pen hover:underline"
            >
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="rounded-full border-2 border-ink px-4 py-1 text-[0.95rem] font-bold transition-colors hover:bg-ink hover:text-paper">
                  Sign in
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </nav>
        </div>
      </header>

      <div id="main" className="flex flex-1 flex-col">
        <Outlet />
      </div>

      <footer className="mt-28 border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-muted">
          <p>&copy; 2026 HRA</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            <a href="#" className="hover:text-ink hover:underline">System status</a>
            <a href="#" className="hover:text-ink hover:underline">Privacy</a>
            <a href="#" className="hover:text-ink hover:underline">Terms</a>
            <a href="#" className="hover:text-ink hover:underline">Main site</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
