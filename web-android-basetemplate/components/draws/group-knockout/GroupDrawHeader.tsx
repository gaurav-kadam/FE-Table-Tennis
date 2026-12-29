import React from 'react';
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

type GroupDrawHeaderProps = {
  groupsLength: number;
  groupSlotsLength: number;
  isMobile: boolean;
  maxTeams: number;
};

export default function GroupDrawHeader({
  groupsLength,
  groupSlotsLength,
  isMobile,
  maxTeams,
}: GroupDrawHeaderProps) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        paddingHorizontal: tokens.spacing.lg,
        paddingVertical: tokens.spacing.md,
        marginBottom: tokens.spacing.md,
        backgroundColor: 'transparent',
      }}
    >
      <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text variant="titleMedium">Group + Knockout Draw Builder</Text>
          <Text variant="bodySmall" style={styles.sectionDescription}>
            Create group stage fixtures and knockout qualifier placeholders.
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm }}>
          <AppChip compact icon="account-group-outline">{maxTeams} Teams</AppChip>
          {groupSlotsLength ? <AppChip compact icon="format-list-group">{groupsLength} Groups</AppChip> : null}
        </View>
      </View>
    </View>
  );
}
