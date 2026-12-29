import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { defaultPathForRole, normalizeRole } from '../config/navigation';

export default function Index() {
  const { isLoggedIn, loading, user } = useAuth();
  if (loading) return null;
  return <Redirect href={isLoggedIn ? defaultPathForRole(normalizeRole(user?.role?.role_name)) : '/login'} />;
}
