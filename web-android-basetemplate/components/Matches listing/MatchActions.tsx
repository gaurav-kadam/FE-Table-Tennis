import { StyleSheet, View } from 'react-native';
import { Button, IconButton, useTheme } from 'react-native-paper';

import { MATCH_ACTION_COPY } from '@/constants/match';
import { tokens } from '@/theme/token';

export default function MatchActions({ match, onDelete, onStartMatch, onOpenLive, onViewDetails }: any) {
  const theme = useTheme();
  return (
    <View style={styles.actions}>
      {onViewDetails && <IconButton icon="eye-outline" size={tokens.typography.sizes.body} iconColor={theme.colors.primary} style={styles.actionButton} accessibilityLabel="View match details" onPress={() => onViewDetails(match)} />}
      {match.status === 'SCHEDULED' && onStartMatch && <IconButton icon="play-outline" size={tokens.typography.sizes.body} iconColor={theme.colors.primary} style={styles.actionButton} accessibilityLabel={MATCH_ACTION_COPY.start} onPress={() => onStartMatch(match)} />}
      {(match.status === 'LIVE' || match.status === 'COMPLETED') && onOpenLive && <Button mode="text" compact icon="table-tennis" textColor={theme.colors.primary} style={styles.actionButton} contentStyle={styles.scoringActionContent} accessibilityLabel={match.status === 'LIVE' ? 'Continue scoring' : 'Open completed match'} onPress={() => onOpenLive(match)}>{match.status === 'LIVE' ? 'Continue Scoring' : 'View Score'}</Button>}
      {onDelete && <IconButton icon="delete-outline" size={tokens.typography.sizes.body} iconColor={theme.colors.error} style={styles.actionButton} accessibilityLabel={MATCH_ACTION_COPY.delete} onPress={() => onDelete(match.id)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: tokens.spacing.sm, width: '100%' },
  actionButton: { margin: 0 },
  scoringActionContent: { minHeight: tokens.typography.sizes.body + tokens.spacing.sm },
});
