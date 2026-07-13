import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isLoggingOut } from '../utils/logoutFlag'
import LoadingSpinner from './LoadingSpinner'

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingSpinner />
  if (!isAuthenticated) {
    // A deliberate logout can still leave this route briefly re-rendered
    // with isAuthenticated=false before the navigate-to-"/" from the logout
    // handler takes effect (React Router's data-router navigation is async).
    // Send those straight home instead of recording this route as the
    // post-login redirect target — that trap should only apply when access
    // was blocked outright (e.g. an expired session).
    if (isLoggingOut()) return <Navigate to="/" replace />
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <Outlet />
}
