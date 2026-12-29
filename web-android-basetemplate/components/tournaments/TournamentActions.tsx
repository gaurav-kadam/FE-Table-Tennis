import { StyleSheet, View } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';

import { TOURNAMENT_ACTION_COPY } from '@/constants/tournament';
import { tokens } from '@/theme/token';

export default function TournamentActions({
  tournament,
  onEdit,
  onDelete,
  onView,
  onAttach,
}: any) {
  const theme = useTheme();

  return (
    <View style={styles.actions}>
      {onView && (
        <IconButton
          icon="eye-outline"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.onSurfaceVariant}
          style={styles.actionButton}
          accessibilityLabel={TOURNAMENT_ACTION_COPY.view}
          onPress={() => onView(tournament)}
        />
      )}
      {onAttach && (
        <IconButton
          icon="link-variant"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.secondary}
          style={styles.actionButton}
          accessibilityLabel={TOURNAMENT_ACTION_COPY.matches}
          onPress={() => onAttach(tournament)}
        />
      )}
      {onEdit && (
        <IconButton
          icon="pencil-outline"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.primary}
          style={styles.actionButton}
          accessibilityLabel={TOURNAMENT_ACTION_COPY.update}
          onPress={() => onEdit(tournament)}
        />
      )}
      {onDelete && (
        <IconButton
          icon="delete-outline"
          size={tokens.typography.sizes.body}
          iconColor={theme.colors.error}
          style={styles.actionButton}
          accessibilityLabel={TOURNAMENT_ACTION_COPY.delete}
onPress={() => onDelete(tournament.id)}        />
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
