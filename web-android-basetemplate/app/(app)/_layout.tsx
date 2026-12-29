import { Ionicons } from '@expo/vector-icons';
import { Redirect, Stack, Tabs, usePathname } from 'expo-router';
import { Platform, Text, useWindowDimensions } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import MobileLayout from '../layouts/MobileLayout';
import WebLayout from '../layouts/web/WebLayout';
import { useTheme } from '@/theme/themeContext';
import { canAccessPath, defaultPathForRole, normalizeRole } from '@/config/navigation';

export default function AppLayout() {
  const { isLoggedIn, loading, user } = useAuth();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = Platform.OS !== 'web' || width < 768;
  const role = normalizeRole(user?.role?.role_name);
  const isManager = role === 'superadmin' || role === 'supervisor' || role === 'admin';
  const isOperator = role === 'scorer' || role === 'timekeeper';

  if (loading) return null;
  if (!isLoggedIn) return <Redirect href="/login" />;
  if (!canAccessPath(role, pathname)) return <Redirect href={defaultPathForRole(role)} />;

  if (!isMobile) {
    return <WebLayout><Stack screenOptions={{ headerShown: false }} /></WebLayout>;
  }

  return (
    <MobileLayout>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarStyle: {
            display: route.name === 'MatchScreen' ? 'none' : 'flex',
            height: 64,
            backgroundColor: theme.colors.glassStrong,
            borderTopColor: theme.colors.glassBorder,
            borderTopWidth: 1,
            paddingTop: 6,
            paddingBottom: 5,
            elevation: 12,
          },
          tabBarItemStyle: { borderRadius: 14, marginHorizontal: 2 },
          tabBarLabel: ({ color, focused }) => (
            <Text numberOfLines={1} style={{ color, fontSize: 10, lineHeight: 12, fontWeight: focused ? '600' : '500' }}>
              {route.name === 'dashboard' ? 'Home' : route.name === 'MatchScreen' ? 'Match' : route.name.charAt(0).toUpperCase() + route.name.slice(1)}
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => {
            const icons: Record<string, [any, any]> = {
              dashboard: ['grid-outline', 'grid'], tournaments: ['trophy-outline', 'trophy'],
              teams: ['people-outline', 'people'], players: ['person-outline', 'person'], officials: ['shield-checkmark-outline', 'shield-checkmark'],
              matches: ['football-outline', 'football'], MatchScreen: ['stopwatch-outline', 'stopwatch'],
              settings: ['person-circle-outline', 'person-circle'],
            };
            const [inactive, active] = icons[route.name] ?? ['ellipse-outline', 'ellipse'];
            return <Ionicons name={focused ? active : inactive} size={25} color={color} />;
          },
        })}
      >
        <Tabs.Screen name="dashboard" options={{ href: isManager ? undefined : null }} />
        <Tabs.Screen name="tournaments" options={{ href: isManager ? undefined : null }} />
        <Tabs.Screen name="teams" options={{ href: isManager ? undefined : null }} />
        <Tabs.Screen name="players" options={{ href: isManager ? undefined : null }} />
        <Tabs.Screen name="officials" options={{ href: isManager ? undefined : null }} />
        <Tabs.Screen name="matches" />
        <Tabs.Screen name="settings" options={{ href: isManager || isOperator ? undefined : null }} />
        <Tabs.Screen name="create-tournament" options={{ href: null }} />
        <Tabs.Screen name="tournament-details" options={{ href: null }} />
        <Tabs.Screen name="create-user" options={{ href: null }} />
        <Tabs.Screen name="create-team" options={{ href: null }} />
        <Tabs.Screen name="create-official" options={{ href: null }} />
        <Tabs.Screen name="create-match" options={{ href: null }} />
        <Tabs.Screen name="create-draw" options={{ href: null }} />
        <Tabs.Screen name="users" options={{ href: null }} />
        <Tabs.Screen name="MatchScreen" options={{ href: null }} />
      </Tabs>
    </MobileLayout>
  );
}
