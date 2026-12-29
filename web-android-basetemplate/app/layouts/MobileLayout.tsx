import { usePathname } from 'expo-router';
import { Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/themeContext';

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = useTheme();
  const isIosMatchScreen = Platform.OS === 'ios' && pathname.split('?')[0] === '/MatchScreen';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={isIosMatchScreen ? [] : ['top', 'bottom']}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>{children}</View>
    </SafeAreaView>
  );
}
