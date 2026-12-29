import React from 'react';
import { View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';

type LeagueTeamsSectionProps = {
  isMobile: boolean;
  renderTeam: (slotIndex: number) => React.ReactNode;
  teamSlots: string[];
};

export default function LeagueTeamsSection({ isMobile, renderTeam, teamSlots }: LeagueTeamsSectionProps) {
  const theme = useTheme();

  return (
    <Surface
      elevation={0}
      style={{
        width: '100%',
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        backgroundColor: theme.colors.surface,
        overflow: 'visible',
        zIndex: 900,
      }}
    >
      <View style={{ padding: tokens.spacing.md, backgroundColor: theme.colors.surfaceVariant }}>
        <Text variant="titleSmall">League Teams</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: tokens.spacing.md,
          padding: tokens.spacing.md,
          flexWrap: 'wrap',
          alignItems: 'flex-start',
        }}
      >
        {teamSlots.map((_, index) => (
          <View
            key={`league-team-${index}`}
            style={{
              gap: tokens.spacing.xs,
              zIndex: 1000 - index,
              width: isMobile ? '47%' : undefined,
              minWidth: isMobile ? 150 : 180,
              flex: isMobile ? undefined : 1,
            }}
          >
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Team {index + 1}
            </Text>
            {renderTeam(index)}
          </View>
        ))}
      </View>
    </Surface>
  );
}
