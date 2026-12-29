import React from 'react';
import { View } from 'react-native';
import { DataTable, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import type { DrawGroup } from './types';
import { createGroupFixtures } from './utils';

type FixturesProps = {
  group: DrawGroup;
  groupSlots: string[];
  getTeamName: (value: string) => string;
};

export default function Fixtures({ group, groupSlots, getTeamName }: FixturesProps) {
  const theme = useTheme();
  const fixtures = createGroupFixtures(group.slots, groupSlots, getTeamName);

  return (
    <View style={{ borderWidth: 1, borderColor: theme.colors.outlineVariant, borderRadius: tokens.radius.md, overflow: 'hidden' }}>
      <DataTable>
        <DataTable.Header>
          <DataTable.Title>{group.name} Fixtures</DataTable.Title>
        </DataTable.Header>
        {fixtures.map((fixture, index) => (
          <DataTable.Row key={`${group.name}-fixture-${index}`}>
            <DataTable.Cell>
              <Text variant="bodySmall" numberOfLines={1}>
                {fixture}
              </Text>
            </DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>
    </View>
  );
}
