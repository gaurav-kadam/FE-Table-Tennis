import { Ionicons } from '@expo/vector-icons';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NavItem } from '../../../config/navigation';
import { useAuth } from '../../../context/AuthContext';
import { tokens } from '../../../theme/token';

export default function Sidebar({ menu, path, router, translateX, theme }: { menu: NavItem[]; path: string; router: any; translateX: any; theme: any }) {
  const { logout } = useAuth();
  const handleLogout = async () => { await logout(); router.replace('/login'); };

  return (
    <Animated.View style={[styles.sidebar, { width: theme.layout.shell.sidebarWidth, backgroundColor: theme.colors.glassStrong, borderColor: theme.colors.glassBorder, transform: [{ translateX }], shadowColor: theme.colors.shadow }]}>
      <View style={{ paddingHorizontal: 10, paddingBottom: 12 }}>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 1.3 }}>NAVIGATION</Text>
      </View>
      <ScrollView style={styles.menuScroll} contentContainerStyle={styles.menu} showsVerticalScrollIndicator={false}>
        {menu.map((item) => {
          const active = path.split('?')[0] === item.path;
          return (
            <Pressable key={item.path} accessibilityLabel={item.name} onPress={() => router.replace(item.path)} style={({ pressed }) => [styles.menuButton, { backgroundColor: active ? theme.colors.primary : pressed ? theme.colors.surfacePressed : 'transparent' }]}>
              <View style={[styles.iconShell, { backgroundColor: active ? 'rgba(255,255,255,0.16)' : theme.colors.surfacePressed }]}>
                <Ionicons name={item.icon} size={19} color={active ? '#fff' : theme.colors.textSecondary} />
              </View>
              <Text numberOfLines={1} style={{ flex: 1, color: active ? '#fff' : theme.colors.textPrimary, fontSize: 13, fontWeight: active ? '600' : '500' }}>{item.name}</Text>
              {active ? <View style={styles.activeDot} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.bottomSection, { borderTopColor: theme.colors.border }]}>
        <Pressable onPress={theme.toggleTheme} style={({ pressed }) => [styles.menuButton, { backgroundColor: pressed ? theme.colors.surfacePressed : 'transparent' }]}>
          <View style={[styles.iconShell, { backgroundColor: theme.colors.surfacePressed }]}><Ionicons name={theme.isDark ? 'sunny-outline' : 'moon-outline'} size={19} color={theme.colors.textSecondary} /></View>
          <Text style={{ color: theme.colors.textPrimary, fontSize: 13, fontWeight: '600' }}>{theme.isDark ? 'Light mode' : 'Dark mode'}</Text>
        </Pressable>
        <Pressable onPress={handleLogout} style={({ pressed }) => [styles.menuButton, { backgroundColor: pressed ? theme.colors.actions.deleteBg : 'transparent' }]}>
          <View style={[styles.iconShell, { backgroundColor: theme.colors.actions.deleteBg }]}><Ionicons name="log-out-outline" size={19} color={theme.colors.error} /></View>
          <Text style={{ color: theme.colors.error, fontSize: 13, fontWeight: '700' }}>Sign out</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sidebar: { position: 'absolute', left: 12, top: 8, bottom: 8, zIndex: tokens.layout.shell.zIndexHeader, borderWidth: StyleSheet.hairlineWidth, borderRadius: 22, padding: 10, paddingTop: 16, shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.12, shadowRadius: 30, elevation: 5 },
  menuScroll: { flex: 1, width: '100%' },
  menu: { gap: 7, paddingBottom: 10 },
  menuButton: { width: '100%', minHeight: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 10 },
  iconShell: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#fff', marginRight: 4 },
  bottomSection: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, gap: 6 },
});
