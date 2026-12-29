import { View } from 'react-native';
import { Button, Dialog, Icon, IconButton, Portal, Text, useTheme } from 'react-native-paper';
import { PROFILE_MODAL_COPY } from '@/constants/user';
import { tokens } from '@/theme/token';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  displayName: string;
  displayEmail: string;
  displayRole: string;
}

export default function ProfileModal({ isOpen, onClose, displayName, displayEmail, displayRole }: ProfileModalProps) {
  const theme = useTheme();
  const initial = (displayName || 'U').trim().charAt(0).toUpperCase();

  return (
    <Portal>
      <Dialog
        visible={isOpen}
        onDismiss={onClose}
        style={{
          alignSelf: 'center',
          width: tokens.layout.userModal.profileWidth,
          maxWidth: 440,
          borderRadius: 26,
          overflow: 'hidden',
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
        }}
      >
        <View style={{ padding: 22, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
              <View style={{ width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primaryContainer }}>
                <Text style={{ color: theme.colors.primary, fontSize: 20, fontWeight: '700' }}>{initial}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="titleLarge" style={{ fontWeight: '700' }}>{PROFILE_MODAL_COPY.title}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>Signed-in account details</Text>
              </View>
            </View>
            <IconButton icon="close" onPress={onClose} accessibilityLabel="Close profile" style={{ margin: 0 }} />
          </View>
        </View>

        <Dialog.Content style={{ gap: 10, paddingHorizontal: 22 }}>
          <ProfileField icon="account-outline" label={PROFILE_MODAL_COPY.fullName} value={displayName} capitalize />
          <ProfileField icon="email-outline" label={PROFILE_MODAL_COPY.email} value={displayEmail} />
          <ProfileField icon="shield-account-outline" label={PROFILE_MODAL_COPY.role} value={displayRole} accent />
        </Dialog.Content>

        <Dialog.Actions style={{ paddingHorizontal: 22, paddingBottom: 22, paddingTop: 8 }}>
          <Button mode="contained" onPress={onClose} style={{ flex: 1, borderRadius: 12 }} contentStyle={{ height: 44 }}>
            {PROFILE_MODAL_COPY.close}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

function ProfileField({ icon, label, value, capitalize = false, accent = false }: { icon: string; label: string; value: string; capitalize?: boolean; accent?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceVariant,
    }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ? theme.colors.primaryContainer : theme.colors.surface }}>
        <Icon source={icon} size={19} color={accent ? theme.colors.primary : theme.colors.onSurfaceVariant} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
        <Text numberOfLines={2} variant="bodyLarge" style={{ color: accent ? theme.colors.primary : theme.colors.onSurface, marginTop: 3, fontWeight: accent ? '700' : '600', textTransform: capitalize ? 'capitalize' : 'none' }}>{value}</Text>
      </View>
    </View>
  );
}
