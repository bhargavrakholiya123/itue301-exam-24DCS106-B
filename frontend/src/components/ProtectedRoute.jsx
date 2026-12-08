import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { token, role, initialized } = useAuth();

  if (!initialized) {
    return null;
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}

export default ProtectedRoute;
