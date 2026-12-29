import '../global.css';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { enGB, registerTranslation } from 'react-native-paper-dates';
import { ThemeProvider, useTheme } from '../theme/themeContext';
import { AuthProvider } from '../context/AuthContext';
import { LoaderProvider } from '@/context/LoaderContext';
import { createPaperTheme } from '@/theme/paperTheme';

registerTranslation('en-GB', enGB);

function AppProviders() {
  const theme = useTheme();
  return (
    <SafeAreaProvider>
      <PaperProvider theme={createPaperTheme(theme.isDark)}>
        <LoaderProvider>
          <AuthProvider>
            <StatusBar style={theme.isDark ? 'light' : 'dark'} translucent={false} />
            <Slot />
          </AuthProvider>
        </LoaderProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  return <ThemeProvider><AppProviders /></ThemeProvider>;
}
