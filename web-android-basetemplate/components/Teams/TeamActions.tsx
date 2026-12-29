import { StyleSheet, View } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';

import { TEAM_ACTION_COPY } from '@/constants/team';
import { tokens } from '@/theme/token';

export default function TeamActions({ team, onEdit, onDelete }: any) {
  const theme = useTheme();

  return (
    <View style={styles.actions}>
      {onEdit && (
        <IconButton
          icon="pencil-outline"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.primary}
          style={styles.actionButton}
          accessibilityLabel={TEAM_ACTION_COPY.update}
          onPress={() => onEdit(team)}
        />
      )}
      {onDelete && (
        <IconButton
          icon="delete-outline"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.error}
          style={styles.actionButton}
          accessibilityLabel={TEAM_ACTION_COPY.delete}
          onPress={() => onDelete(team.id)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: tokens.spacing.sm,
    width: '100%',
  },
  actionButton: {
    margin: 0,
  },
});
