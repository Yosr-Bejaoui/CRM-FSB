import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ permissions, children, fallback = '/app' }) => {
  const { user, booting, can } = useAuth();
  const location = useLocation();

  if (booting) return null;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const allowed = permissions.some((permission) => can(permission));
  if (!allowed) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
