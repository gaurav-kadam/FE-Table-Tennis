import React from 'react';
import { View } from 'react-native';
import { DataTable, Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import type { LeagueFixture } from './types';

type LeagueFixturesSectionProps = {
  fixtures: LeagueFixture[];
  getTeamName: (value: string) => string;
};

export default function LeagueFixturesSection({ fixtures, getTeamName }: LeagueFixturesSectionProps) {
  const theme = useTheme();

  return (
    <Surface
      elevation={0}
      style={{
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        backgroundColor: theme.colors.surface,
        overflow: 'hidden',
      }}
    >
      <View style={{ padding: tokens.spacing.md, backgroundColor: theme.colors.surfaceVariant }}>
        <Text variant="titleSmall">League Fixtures</Text>
      </View>
      <DataTable>
        <DataTable.Header>
          <DataTable.Title style={{ flex: 0.7 }}>Match No.</DataTable.Title>
          <DataTable.Title>White Team</DataTable.Title>
          <DataTable.Title>Blue Team</DataTable.Title>
        </DataTable.Header>
        {fixtures.map((fixture) => (
          <DataTable.Row key={`league-fixture-${fixture.matchNo}`}>
            <DataTable.Cell style={{ flex: 0.7 }}>
              <Text variant="bodySmall">{fixture.matchNo}</Text>
            </DataTable.Cell>
            <DataTable.Cell>
              <Text variant="bodySmall" numberOfLines={1}>{getTeamName(fixture.whiteTeam)}</Text>
            </DataTable.Cell>
            <DataTable.Cell>
              <Text variant="bodySmall" numberOfLines={1}>{getTeamName(fixture.blueTeam)}</Text>
            </DataTable.Cell>
          </DataTable.Row>
        ))}
        {!fixtures.length ? (
          <View style={{ padding: tokens.spacing.lg, alignItems: 'center' }}>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Select at least two teams to generate fixtures.
            </Text>
          </View>
        ) : null}
      </DataTable>
    </Surface>
  );
}
