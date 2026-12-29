import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import { tokens } from '@/theme/token';

type Option = { value: string; label: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  compact?: boolean;
};

export default function FilterPills({ value, onChange, options, compact = false }: Props) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing.sm }}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => ({
              minWidth: compact ? 76 : 112,
              height: compact ? 34 : 38,
              paddingHorizontal: compact ? 14 : 18,
              borderRadius: tokens.radius.round,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: selected ? theme.colors.primary : theme.colors.outlineVariant,
              backgroundColor: selected
                ? theme.colors.primaryContainer
                : pressed
                  ? theme.colors.surfaceVariant
                  : theme.colors.surface,
            })}
          >
            <Text style={{
              color: selected ? theme.colors.primary : theme.colors.onSurfaceVariant,
              fontSize: 13,
              fontWeight: selected ? '600' : '500',
            }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
