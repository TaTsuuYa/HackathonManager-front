// Signals a deliberate, in-progress logout to ProtectedRoute. React Router's
// data router navigation is asynchronous even without loaders, so navigating
// to "/" from the logout handler can't be reliably ordered before the auth
// state change — ProtectedRoute may still re-render the just-abandoned
// protected route with isAuthenticated=false first. This flag lets it tell
// "user just logged out" apart from "session expired while browsing", so it
// doesn't record the old route as the post-login redirect target.
let loggingOut = false
let clearTimer = null

export function markLoggingOut() {
  loggingOut = true
  clearTimeout(clearTimer)
  clearTimer = setTimeout(() => {
    loggingOut = false
  }, 1000)
}

export function isLoggingOut() {
  return loggingOut
}
