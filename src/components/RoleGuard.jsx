import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RoleGuard({ allowedRoles }) {
  const { user } = useAuth()

  if (!allowedRoles.includes(user?.role)) return <Navigate to="/403" replace />
  return <Outlet />
}
