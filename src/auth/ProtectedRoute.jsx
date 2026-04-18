import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { AUTH_ENABLED } from './config';
import Loading from '../components/Loading';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (!AUTH_ENABLED) return children;
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
