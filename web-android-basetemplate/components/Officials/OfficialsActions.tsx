import { StyleSheet, View } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';

import { OFFICIAL_ACTION_COPY } from '@/constants/official';
import { tokens } from '@/theme/token';

export default function OfficialsActions({ official, onEdit, onDelete }: any) {
  const theme = useTheme();
  return (
    <View style={styles.actions}>
      {onEdit && <IconButton icon="pencil-outline" size={tokens.typography.sizes.body} iconColor={theme.colors.primary} style={styles.actionButton} accessibilityLabel={OFFICIAL_ACTION_COPY.update} onPress={() => onEdit(official)} />}
      {onDelete && <IconButton icon="delete-outline" size={tokens.typography.sizes.body} iconColor={theme.colors.error} style={styles.actionButton} accessibilityLabel={OFFICIAL_ACTION_COPY.delete} onPress={() => onDelete(official.id)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: tokens.spacing.sm, width: '100%' },
  actionButton: { margin: 0 },
});
