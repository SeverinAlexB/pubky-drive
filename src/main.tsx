// Global styles come first, so component styles can override them.
import './styles/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { SHOW_REQUEST_MONITOR } from './config'
import { installRequestMonitor } from './dev/requestCounts'
import { ACCOUNTS_CALLBACK, openFromAccounts } from './pubky/auth'

// Count requests from the start, before the SDK sends any.
if (SHOW_REQUEST_MONITOR) installRequestMonitor()

const root = createRoot(document.getElementById('root')!)

async function start() {
  if (location.pathname === ACCOUNTS_CALLBACK) {
    root.render(<p className="app-loading">Signing in…</p>)
    let next
    try {
      next = await openFromAccounts()
    } catch (error) {
      root.render(
        <p className="app-error" role="alert">
          {error instanceof Error ? error.message : 'Could not sign in.'}{' '}
          <a href="/">Back to Drive</a>
        </p>,
      )
      return
    } finally {
      history.replaceState(null, '', '/')
    }
    if (next) return location.replace(next)
  }
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void start()
