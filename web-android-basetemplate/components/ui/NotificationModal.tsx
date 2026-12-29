import React from 'react';
import { View } from 'react-native';
import { Button, Dialog, Icon, Portal, Text, useTheme } from 'react-native-paper';
import { NOTIFICATION_ICONS, UI_COPY } from '@/constants/ui';
import { tokens } from '@/theme/token';

export type NotifType = 'success' | 'error' | 'confirm';

interface NotificationModalProps {
  visible: boolean;
  type: NotifType;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export default function NotificationModal({
  visible,
  type,
  title,
  message,
  onClose,
  onConfirm,
  confirmLabel = UI_COPY.confirmLabel,
  cancelLabel = UI_COPY.cancelLabel,
}: NotificationModalProps) {
  const theme = useTheme();
  const isConfirm = type === 'confirm';
  const isSuccess = type === 'success';
  const iconColor = isSuccess ? theme.colors.tertiary : theme.colors.error;
  const iconBg = isSuccess ? theme.colors.tertiaryContainer : theme.colors.errorContainer;

  const handleConfirm = () => {
    onConfirm?.();
    onClose();
  };

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onClose}
        style={{
          alignSelf: 'center',
          width: '90%',
          maxWidth: 430,
          borderRadius: 26,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
          overflow: 'hidden',
        }}
      >
        <Dialog.Content style={{ alignItems: 'center', paddingTop: 26, paddingHorizontal: 26, paddingBottom: 18 }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: iconBg, marginBottom: 18 }}>
            <Icon source={NOTIFICATION_ICONS[type]} size={34} color={iconColor} />
          </View>
          <Text variant="titleLarge" style={{ textAlign: 'center', fontWeight: '700', color: theme.colors.onSurface }}>{title}</Text>
          <Text variant="bodyMedium" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant, marginTop: 8, lineHeight: 21, maxWidth: 340 }}>{message}</Text>
        </Dialog.Content>

        <Dialog.Actions style={{ paddingHorizontal: 22, paddingBottom: 22, paddingTop: 4, gap: 10 }}>
          {isConfirm ? (
            <Button mode="outlined" onPress={onClose} style={{ flex: 1, borderRadius: 12, borderColor: theme.colors.outlineVariant }} contentStyle={{ height: 44 }}>
              {cancelLabel}
            </Button>
          ) : null}
          <Button
            mode="contained"
            onPress={isConfirm ? handleConfirm : onClose}
            buttonColor={isConfirm ? theme.colors.error : undefined}
            textColor={isConfirm ? theme.colors.onError : undefined}
            style={{ flex: 1, borderRadius: 12 }}
            contentStyle={{ height: 44 }}
          >
            {isConfirm ? confirmLabel : UI_COPY.acknowledgeLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
