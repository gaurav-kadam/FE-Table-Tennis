import React from 'react';
import { View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import type { DrawGroup } from './types';

type GroupsSectionProps = {
  groups: DrawGroup[];
  isMobile: boolean;
  renderTeam: (slotIndex: number) => React.ReactNode;
};

export default function GroupsSection({ groups, isMobile, renderTeam }: GroupsSectionProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: tokens.spacing.md }}>
      {groups.map((group, groupIndex) => (
        <Surface
          key={group.name}
          elevation={0}
          style={{
            width: '100%',
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            borderRadius: tokens.radius.md,
            backgroundColor: theme.colors.surface,
            overflow: 'visible',
            zIndex: 1000 - groupIndex,
          }}
        >
          <View style={{ padding: tokens.spacing.md, backgroundColor: theme.colors.surfaceVariant }}>
            <Text variant="titleSmall">{group.name}</Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              gap: tokens.spacing.md,
              padding: tokens.spacing.md,
              flexWrap: isMobile ? 'wrap' : 'nowrap',
              alignItems: 'flex-start',
            }}
          >
            {group.slots.map((slotIndex, index) => (
              <View
                key={`${group.name}-${slotIndex}`}
                style={{
                  gap: tokens.spacing.xs,
                  zIndex: 1000 - index,
                  flex: isMobile ? undefined : 1,
                  width: isMobile ? '47%' : undefined,
                  minWidth: isMobile ? 150 : 180,
                }}
              >
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Team {index + 1}
                </Text>
                {renderTeam(slotIndex)}
              </View>
            ))}
          </View>
        </Surface>
      ))}
    </View>
  );
}
