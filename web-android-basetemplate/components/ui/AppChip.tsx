import React from 'react';
import type { ComponentProps } from 'react';
import { Chip as PaperChip, useTheme } from 'react-native-paper';
import { tokens } from '@/theme/token';

type Props = ComponentProps<typeof PaperChip>;

export default function AppChip({ style, textStyle, compact = true, ...props }: Props) {
  const theme = useTheme();
  return (
    <PaperChip
      {...props}
      compact={compact}
      style={[
        {
          alignSelf: 'flex-start',
          minHeight: 32,
          borderRadius: tokens.radius.round,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
          backgroundColor: theme.colors.surfaceVariant,
        },
        style,
      ]}
      textStyle={[
        {
          marginVertical: 0,
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '600',
          letterSpacing: 0.05,
        },
        textStyle,
      ]}
    />
  );
}
