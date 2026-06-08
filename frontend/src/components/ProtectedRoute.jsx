import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ permissions, children, fallback = '/' }) => {
  const { can } = useAuth();
  const allowed = permissions.some((permission) => can(permission));

  if (!allowed) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
