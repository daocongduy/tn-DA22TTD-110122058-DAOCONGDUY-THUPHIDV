import { Navigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'

function PermissionRoute({ permissionKey, children }) {
  const { canAccess, homePathByRole } = useAuth()

  if (!canAccess(permissionKey)) {
    return <Navigate to={homePathByRole()} replace />
  }

  return children
}

export default PermissionRoute
