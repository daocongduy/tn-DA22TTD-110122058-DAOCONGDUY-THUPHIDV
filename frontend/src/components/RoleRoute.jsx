import { Navigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'

function RoleRoute({ allow, children }) {
  const { user, homePathByRole } = useAuth()

  if (!user || !allow.includes(user.role)) {
    return <Navigate to={homePathByRole()} replace />
  }

  return children
}

export default RoleRoute
