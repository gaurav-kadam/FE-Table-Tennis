import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { theme as lightTheme } from './theme';

const THEME_STORAGE_KEY = 'waterpolo-color-mode';
type ThemeMode = 'light' | 'dark' | 'system';

const darkColors = {
  ...lightTheme.colors,
  background: '#07111F',
  surface: '#0D1A2B',
  secondary: '#13243A',
  textPrimary: '#F4F7FB',
  textSecondary: '#96A8C1',
  border: 'rgba(160, 181, 211, 0.18)',
  black: '#000000',
  overlay: 'rgba(1, 7, 15, 0.78)',
  surfacePressed: 'rgba(119, 158, 255, 0.10)',
  tableHeader: 'rgba(19, 36, 58, 0.92)',
  tableRowHover: 'rgba(91, 140, 255, 0.08)',
  glass: 'rgba(13, 26, 43, 0.72)',
  glassStrong: 'rgba(13, 26, 43, 0.90)',
  glassBorder: 'rgba(160, 181, 211, 0.16)',
  shadow: '#000000',
  gradientStart: '#07111F',
  gradientEnd: '#0C2438',
  actions: {
    ...lightTheme.colors.actions,
    saveBg: '#11352D',
    saveText: '#75E7BF',
    deleteBg: '#3A1820',
    disabledBg: '#33445C',
  },
};

const darkTheme = {
  ...lightTheme,
  colors: darkColors,
  card: { ...lightTheme.card, background: darkColors.surface },
};

type AppTheme = typeof lightTheme & {
  isDark: boolean;
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<AppTheme>({
  ...lightTheme,
  isDark: false,
  mode: 'system',
  toggleTheme: () => undefined,
  setThemeMode: () => undefined,
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setMode(saved);
      })
      .catch(() => undefined);
  }, []);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(() => undefined);
  }, []);

  const toggleTheme = useCallback(() => setThemeMode(isDark ? 'light' : 'dark'), [isDark, setThemeMode]);

  const value = useMemo(() => ({
    ...(isDark ? darkTheme : lightTheme),
    isDark,
    mode,
    toggleTheme,
    setThemeMode,
  }), [isDark, mode, toggleTheme, setThemeMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
