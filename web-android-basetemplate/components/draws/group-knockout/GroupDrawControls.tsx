import React from 'react';
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import {Button} from 'react-native-paper';
import { tokens } from '@/theme/token';
import OverlaySelect from './OverlaySelect';
import type { SelectOption } from './types';

type FieldProps = {
  label: string;
  isMobile: boolean;
  children: React.ReactNode;
};

type GroupDrawControlsProps = {
  groupCount: string;
  groupOptions: SelectOption[];
  isMobile: boolean;
  maxTeams: number;
  onGenerate: () => void;
  onGroupCountChange: (value: string) => void;
  onQualifyPerGroupChange: (value: string) => void;
  onTeamCountChange: (value: string) => void;
  qualifyOptions: SelectOption[];
  qualifyPerGroup: string;
  teamCount: string;
  teamOptions: SelectOption[];
};

export default function GroupDrawControls({
  groupCount,
  groupOptions,
  isMobile,
  maxTeams,
  onGenerate,
  onGroupCountChange,
  onQualifyPerGroupChange,
  onTeamCountChange,
  qualifyOptions,
  qualifyPerGroup,
  teamCount,
  teamOptions,
}: GroupDrawControlsProps) {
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
      <Field label="Number of Teams" isMobile={isMobile}>
        <OverlaySelect
          value={teamCount}
          onChange={onTeamCountChange}
          options={teamOptions}
          placeholder="Select teams"
        />
      </Field>
      <Field label="Number of Groups" isMobile={isMobile}>
        <OverlaySelect
          value={groupCount}
          onChange={onGroupCountChange}
          options={groupOptions}
          placeholder="Select groups"
        />
      </Field>
      <Field label="Qualify Per Group" isMobile={isMobile}>
        <OverlaySelect
          value={qualifyPerGroup}
          onChange={onQualifyPerGroupChange}
          options={qualifyOptions}
          placeholder="Select qualify"
        />
      </Field>
     <Button
  mode="contained"
  icon="source-branch"
  disabled={!teamCount || !groupCount || !qualifyPerGroup || maxTeams < 2}
  onPress={onGenerate}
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

function Field({ label, isMobile, children }: FieldProps) {
  const theme = useTheme();
  return (
    <View style={{ width: isMobile ? '100%' : 220, maxWidth: '100%', zIndex: 9999 }}>
      <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: tokens.spacing.xs }}>
        {label}
      </Text>
      {children}
    </View>
  );
}
