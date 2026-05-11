import { Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    try {
      const decoded = jwtDecode(token);
      // Spring mette i ruoli in "roles" o "authorities"
      const roles = decoded.roles || decoded.authorities || [];
      const hasRole = Array.isArray(roles)
        ? roles.includes(`ROLE_${requiredRole}`) || roles.includes(requiredRole)
        : roles === `ROLE_${requiredRole}`;

      if (!hasRole) return <Navigate to="/unauthorized" replace />;
    } catch {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}