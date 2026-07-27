import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ permissions, children, fallback = '/login' }) => {
  const { user, can } = useAuth();
  const location = useLocation();
  const allowed = permissions.some((permission) => can(permission));

  if (!user) {
    return <Navigate to={fallback} replace state={{ from: location }} />;
  }

  if (!allowed) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
