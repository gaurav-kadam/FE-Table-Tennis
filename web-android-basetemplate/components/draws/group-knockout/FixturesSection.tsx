import React from 'react';
import { ScrollView, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import Fixtures from './Fixtures';
import type { DrawGroup } from './types';

type FixturesSectionProps = {
  getTeamName: (value: string) => string;
  groups: DrawGroup[];
  groupSlots: string[];
  isMobile: boolean;
};

export default function FixturesSection({
  getTeamName,
  groups,
  groupSlots,
  isMobile,
}: FixturesSectionProps) {
  const theme = useTheme();

  return (
    <Surface
      elevation={0}
      style={{
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        backgroundColor: theme.colors.surface,
        overflow: 'visible',
      }}
    >
      <View style={{ padding: tokens.spacing.md, backgroundColor: theme.colors.surfaceVariant }}>
        <Text variant="titleSmall">Group Fixtures</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View
          style={{
            flexDirection: 'row',
            gap: tokens.spacing.md,
            padding: tokens.spacing.md,
            alignItems: 'flex-start',
          }}
        >
          {groups.map((group) => (
            <View key={`${group.name}-fixtures`} style={{ width: isMobile ? 260 : 360 }}>
              <Fixtures group={group} groupSlots={groupSlots} getTeamName={getTeamName} />
            </View>
          ))}
        </View>
      </ScrollView>
    </Surface>
  );
}
