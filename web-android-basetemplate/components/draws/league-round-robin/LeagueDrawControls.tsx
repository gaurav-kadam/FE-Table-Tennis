import React from 'react';
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import {Button} from 'react-native-paper';
import { tokens } from '@/theme/token';
import OverlaySelect from '../group-knockout/OverlaySelect';
import type { SelectOption } from './types';

type LeagueDrawControlsProps = {
  isMobile: boolean;
  maxTeams: number;
  onGenerate: () => void;
  onTeamCountChange: (value: string) => void;
  teamCount: string;
  teamOptions: SelectOption[];
};

export default function LeagueDrawControls({
  isMobile,
  maxTeams,
  onGenerate,
  onTeamCountChange,
  teamCount,
  teamOptions,
}: LeagueDrawControlsProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'flex-end',
        gap: tokens.spacing.md,
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        padding: tokens.spacing.lg,
        backgroundColor: theme.colors.surface,
        zIndex: 1000,
        elevation: 5,
      }}
    >
      <View style={{ width: isMobile ? '100%' : 220, maxWidth: '100%', zIndex: 9999 }}>
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: tokens.spacing.xs }}>
          Number of Teams
        </Text>
        <OverlaySelect
          value={teamCount}
          onChange={onTeamCountChange}
          options={teamOptions}
          placeholder="Select teams"
        />
      </View>
        <Button
  mode="contained"
  icon="source-branch"
 disabled={!teamCount || maxTeams < 2}  onPress={onGenerate}
  contentStyle={{
    paddingHorizontal: tokens.spacing.lg,
  }}
  style={{
    borderRadius: tokens.radius.md,
  }}
  >
  Generate Draw
</Button>

    </View>
  );
}

