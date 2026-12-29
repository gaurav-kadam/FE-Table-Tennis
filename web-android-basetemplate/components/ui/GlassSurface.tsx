import React from 'react';
import { Platform, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/themeContext';

type Props = ViewProps & {
  intensity?: 'subtle' | 'strong';
  style?: ViewStyle | ViewStyle[];
};

export default function GlassSurface({ intensity = 'subtle', style, children, ...props }: Props) {
  const theme = useTheme();
  const webBlur = Platform.OS === 'web'
    ? ({ backdropFilter: `blur(${intensity === 'strong' ? 24 : 16}px)`, WebkitBackdropFilter: `blur(${intensity === 'strong' ? 24 : 16}px)` } as any)
    : null;

  return (
    <View
      {...props}
      style={[
        styles.base,
        {
          backgroundColor: intensity === 'strong' ? theme.colors.glassStrong : theme.colors.glass,
          borderColor: theme.colors.glassBorder,
          shadowColor: theme.colors.shadow,
        },
        webBlur,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 4,
  },
});
