import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { defaultPathForRole, normalizeRole } from '../../config/navigation';

export default function AuthLayout() {
  const { isLoggedIn, loading, user } = useAuth();
  if (loading) return null;
  if (isLoggedIn) return <Redirect href={defaultPathForRole(normalizeRole(user?.role?.role_name))} />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
