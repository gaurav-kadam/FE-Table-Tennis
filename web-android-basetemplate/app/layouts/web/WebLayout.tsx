import { usePathname, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../../../theme/themeContext';
import { useFullscreenStore } from '../../../stores/fullscreen.store';
import { useAuth } from '../../../context/AuthContext';
import AppLoader from '../../../components/ui/AppLoader';
import { NAV_ITEMS, canAccessPath, defaultPathForRole, normalizeRole } from '../../../config/navigation';
import Content from './Content';
import Footer from './Footer';
import Header from './Header';
import Sidebar from './Sidebar';

export default function WebLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const { user, loading } = useAuth();
  const { isFullscreen } = useFullscreenStore();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const anim = useRef(new Animated.Value(1)).current;

  const role = normalizeRole(user?.role?.role_name);
  const basePath = pathname.split('?')[0];
  const isMatchScreen = basePath === '/MatchScreen';
  const menu = NAV_ITEMS.filter((item) => canAccessPath(role, item.path));

  useEffect(() => {
    if (!loading && !canAccessPath(role, basePath)) {
      router.replace(defaultPathForRole(role));
    }
  }, [basePath, loading, role, router]);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: isSidebarOpen ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [anim, isSidebarOpen]);

  const sidebarTranslate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-theme.layout.shell.sidebarWidth - 16, 0],
  });
  const contentMargin = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, theme.layout.shell.sidebarWidth],
  });

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <AppLoader label="Loading application…" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {!isFullscreen && !isMatchScreen ? <Header onToggle={() => setSidebarOpen((open) => !open)} /> : null}
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {!isFullscreen && !isMatchScreen ? (
          <Sidebar menu={menu} path={pathname} router={router} translateX={sidebarTranslate} theme={theme} />
        ) : null}
        <Content marginLeft={isFullscreen || isMatchScreen ? 0 : contentMargin} theme={theme}>
          {children}
        </Content>
      </View>
      {!isFullscreen && !isMatchScreen ? <Footer theme={theme} /> : null}
    </View>
  );
}
