import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { tokens } from './token';

export const createPaperTheme = (isDark: boolean): MD3Theme => {
  const base = isDark ? MD3DarkTheme : MD3LightTheme;
  const surface = isDark ? '#0D1A2B' : '#F8FBFF';
  const background = isDark ? '#07111F' : '#EAF0F7';
  const text = isDark ? '#F4F7FB' : '#11213A';
  const muted = isDark ? '#96A8C1' : '#66758D';
  const border = isDark ? 'rgba(160,181,211,0.18)' : 'rgba(104,126,157,0.22)';

  const fonts = Object.fromEntries(
    Object.entries(base.fonts).map(([variant, config]) => [
      variant,
      { ...config, fontFamily: 'System' },
    ]),
  ) as MD3Theme['fonts'];

  // Product typography: native system face on iOS/Android, with a restrained
  // weight hierarchy. This keeps tables dense and readable without the heavy
  // 'dashboard template' appearance caused by 800/900 weights everywhere.
  Object.assign(fonts, {
    displayLarge: { ...fonts.displayLarge, fontWeight: '700', letterSpacing: -0.8 },
    displayMedium: { ...fonts.displayMedium, fontWeight: '700', letterSpacing: -0.6 },
    displaySmall: { ...fonts.displaySmall, fontWeight: '700', letterSpacing: -0.4 },
    headlineLarge: { ...fonts.headlineLarge, fontWeight: '700', letterSpacing: -0.35 },
    headlineMedium: { ...fonts.headlineMedium, fontWeight: '700', letterSpacing: -0.25 },
    headlineSmall: { ...fonts.headlineSmall, fontWeight: '600', letterSpacing: -0.15 },
    titleLarge: { ...fonts.titleLarge, fontWeight: '600', letterSpacing: -0.1 },
    titleMedium: { ...fonts.titleMedium, fontWeight: '600', letterSpacing: 0 },
    titleSmall: { ...fonts.titleSmall, fontWeight: '600', letterSpacing: 0.05 },
    bodyLarge: { ...fonts.bodyLarge, fontWeight: '400', letterSpacing: 0.05 },
    bodyMedium: { ...fonts.bodyMedium, fontWeight: '400', letterSpacing: 0.05 },
    bodySmall: { ...fonts.bodySmall, fontWeight: '400', letterSpacing: 0.1 },
    labelLarge: { ...fonts.labelLarge, fontWeight: '600', letterSpacing: 0.1 },
    labelMedium: { ...fonts.labelMedium, fontWeight: '600', letterSpacing: 0.15 },
    labelSmall: { ...fonts.labelSmall, fontWeight: '600', letterSpacing: 0.2 },
  });

  return {
    ...base,
    fonts,
    roundness: 14,
    colors: {
      ...base.colors,
      primary: tokens.colors.primary,
      onPrimary: '#FFFFFF',
      primaryContainer: isDark ? '#193A6B' : '#DCE8FF',
      onPrimaryContainer: isDark ? '#E8F0FF' : '#17345F',
      secondary: '#37D6C2',
      onSecondary: '#041A18',
      secondaryContainer: isDark ? '#113B39' : '#D9F8F2',
      onSecondaryContainer: isDark ? '#C5FFF4' : '#123B37',
      tertiary: tokens.colors.success,
      onTertiary: '#FFFFFF',
      tertiaryContainer: isDark ? '#11352D' : '#DDF8ED',
      onTertiaryContainer: isDark ? '#75E7BF' : '#126746',
      error: tokens.colors.error,
      onError: '#FFFFFF',
      errorContainer: isDark ? '#3A1820' : '#FFE4E7',
      onErrorContainer: isDark ? '#FFB5BE' : '#A52032',
      background,
      onBackground: text,
      surface,
      onSurface: text,
      surfaceVariant: isDark ? '#13243A' : '#EEF3FA',
      onSurfaceVariant: muted,
      outline: border,
      outlineVariant: border,
      surfaceDisabled: isDark ? '#142235' : '#E6ECF4',
      onSurfaceDisabled: muted,
      scrim: '#000000',
    },
  };
};

export const paperTheme = createPaperTheme(false);
