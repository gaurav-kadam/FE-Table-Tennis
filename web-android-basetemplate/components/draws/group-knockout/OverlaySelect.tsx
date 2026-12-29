import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import type { SelectOption } from './types';

type OverlaySelectProps = {
  options?: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  reserveDropdownSpace?: boolean;
};

export default function OverlaySelect({
  options = [],
  value,
  onChange,
  placeholder = 'Select option',
  reserveDropdownSpace = false,
}: OverlaySelectProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const dropdownMaxHeight = 240;

  return (
    <View
      style={{
        width: '100%',
        position: 'relative',
        zIndex: open ? 10000 : 1,
        marginBottom: open && reserveDropdownSpace ? dropdownMaxHeight + tokens.spacing.xs : 0,
      }}
    >
      <Pressable
        onPress={() => setOpen(!open)}
        style={{
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
          minHeight: tokens.layout.form.controlMinHeight,
          justifyContent: 'center',
          paddingHorizontal: tokens.spacing.md,
          paddingVertical: tokens.spacing.sm,
          borderRadius: tokens.radius.md,
          backgroundColor: theme.colors.surface,
        }}
      >
        <Text variant="bodyMedium">
          {selected ? selected.label : placeholder}
        </Text>
      </Pressable>

      {open ? (
        <View
          style={{
            position: 'absolute',
            top: tokens.layout.form.controlMinHeight + 4,
            left: 0,
            right: 0,
            zIndex: 10000,
            elevation: 10,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            borderRadius: tokens.radius.md,
            backgroundColor: theme.colors.surface,
            overflow: 'hidden',
          }}
        >
          <ScrollView
            style={{ maxHeight: dropdownMaxHeight }}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          >
            {options.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={{ padding: tokens.spacing.md }}
              >
                <Text variant="bodyMedium">{option.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}
