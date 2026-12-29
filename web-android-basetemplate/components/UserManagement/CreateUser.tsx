import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Divider,
  Menu,
  Surface,
  Text,
  TextInput,
  useTheme,
  Button,
} from 'react-native-paper';


import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import { EMPTY_USER_FORM, type UserFormData } from '@/constants/user';
import { getRoles } from '@/services/role/Role.services';
import UserService from '@/services/users/user.Service';
import { commonStyles } from '@/theme/commonStyles';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

type Role = {
  role_id: number;
  role_name: string;
  is_active: boolean;
};

export default function CreateUserScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const formStyles = createFormStyles(theme, isMobile);
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const isEditing = Boolean(userId);
  const [formData, setFormData] = useState<UserFormData>(EMPTY_USER_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [roles, setRoles] = useState<Role[]>([]);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);

  useEffect(() => {
    let active = true;
    const loadRoles = async () => {
      try {
        const response = await getRoles();
        const data = response?.data?.data ?? response?.data ?? response;
        if (active) {
          setRoles(
            (Array.isArray(data) ? data : []).filter(
              (role: Role) => role.is_active !== false,
            ),
          );
        }
      } catch {
        if (active) setSaveError(true);
      }
    };
    loadRoles();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      setFormData(EMPTY_USER_FORM);
      return;
    }

    let active = true;
    const loadUser = async () => {
      try {
        setLoadingUser(true);
        const response = await UserService.getUserById(Number(userId));
        const user = response?.data?.data ?? response?.data ?? response;
        if (!active) return;
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          password: '',
          roleId: user?.role?.role_id
            ? String(user.role.role_id)
            : user?.role_id
              ? String(user.role_id)
              : '',
        });
      } catch {
        if (active) setSaveError(true);
      } finally {
        if (active) setLoadingUser(false);
      }
    };
    loadUser();
    return () => {
      active = false;
    };
  }, [userId]);

  const update = (field: keyof UserFormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!formData.name.trim()) nextErrors.name = 'Required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      nextErrors.name = 'Letters and spaces only';
    }
    if (!formData.email.trim()) nextErrors.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!isEditing && !formData.password) nextErrors.password = 'Required';
    else if (formData.password && formData.password.length < 6) {
      nextErrors.password = 'Use at least 6 characters';
    }
    if (!formData.roleId) nextErrors.roleId = 'Required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      const payload: Record<string, any> = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role_id: Number(formData.roleId),
      };
      if (formData.password) payload.password = formData.password;

      if (isEditing) {
        await UserService.updateUser(Number(userId), payload);
      } else {
        await UserService.createUser(payload);
      }
      router.replace('/users');
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const selectedRole = roles.find(
    (role) => String(role.role_id) === formData.roleId,
  );

  return (
    <Surface
      elevation={0}
      style={formStyles.page}
    >
      {loadingUser ? (
        <AppLoader label="Loading user…" />
      ) : (
      <>
      <View style={formStyles.header}>
        <View style={formStyles.headerCopy}>
          <Text variant="headlineSmall">
            {isEditing ? 'Update User' : 'Create New User'}
          </Text>
          <Text
            variant="bodyMedium"
            style={formStyles.headerDescription}
          >
            {isEditing
              ? 'Review and update the account and access details below.'
              : 'Enter the account and access details below.'}
          </Text>
        </View>
        <Button style={formStyles.headerAction} mode="text" icon="arrow-left" onPress={() => router.replace('/users')}>
          Back
        </Button>
      </View>

      <Divider style={formStyles.pageDivider} />

      <ScrollView
        style={formStyles.scroll}
        contentContainerStyle={formStyles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={formStyles.sections}>
          <FormSection title="Account Details" isMobile={isMobile}>
            <View style={formStyles.grid}>
              <View style={formStyles.fieldHalf}><PaperField
                label="Full Name"
                placeholder="Enter full name"
                value={formData.name}
                error={errors.name}
                onChangeText={(value: string) => update('name', value)}
              /></View>
              <View style={formStyles.fieldHalf}><PaperField
                label="Email Address"
                placeholder="Enter email address"
                value={formData.email}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(value: string) => update('email', value)}
              /></View>
              <View style={formStyles.fieldHalf}><PaperField
                label="Password"
                placeholder={
                  isEditing
                    ? 'Leave blank to keep current password'
                    : 'Create a secure password'
                }
                value={formData.password}
                error={errors.password}
                secureTextEntry
                onChangeText={(value: string) => update('password', value)}
              /></View>
            </View>
          </FormSection>

          <FormSection title="Access Details" isMobile={isMobile}>
            <View style={formStyles.fieldHalf}>
              <Menu
                visible={roleMenuOpen}
                onDismiss={() => setRoleMenuOpen(false)}
                anchor={
                  <TextInput
                    mode="outlined"
                    style={formStyles.input}
                    label="User Role"
                    value={selectedRole?.role_name || ''}
                    placeholder="Select user role"
                    error={Boolean(errors.roleId)}
                    editable={false}
                    right={
                      <TextInput.Icon
                        icon="menu-down"
                        onPress={() => setRoleMenuOpen(true)}
                      />
                    }
                    onPressIn={() => setRoleMenuOpen(true)}
                  />
                }
              >
                {roles.map((role) => (
                  <Menu.Item
                    key={role.role_id}
                    title={role.role_name}
                    onPress={() => {
                      update('roleId', String(role.role_id));
                      setRoleMenuOpen(false);
                    }}
                  />
                ))}
              </Menu>
              <HelperError message={errors.roleId} />
            </View>
          </FormSection>
        </View>
      </ScrollView>

      <View style={formStyles.actionsShell}>
      <View style={formStyles.actions}>
        <Button
                     mode="outlined"
                     disabled={saving}
                     onPress={() => router.replace('/users')}
                     style={[
                       formStyles.actionButton,
                       {
                         borderRadius: tokens.radius.md,
                       },
                     ]}
                   >
                     Cancel
                   </Button>
                              <Button
                     mode="contained"
                     loading={saving}
                     disabled={saving}
                     onPress={handleSave}
                     style={[
                       formStyles.actionButton,
                       {
                         borderRadius: tokens.radius.md,
                       },
                     ]}
                   >
                     {isEditing ? 'Update' : 'Create'}
                   </Button>
      </View>
      </View>

      <NotificationModal
        visible={saveError}
        type="error"
        title="Error"
        message={
          isEditing
            ? 'Failed to load or update the user. Please try again.'
            : 'Failed to load roles or create the user. Please try again.'
        }
        onClose={() => setSaveError(false)}
      />
      </>
      )}
    </Surface>
  );
}

function FormSection({
  title,
  children,
  isMobile,
}: {
  title: string;
  children: React.ReactNode;
  isMobile: boolean;
}) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  return (
    <Surface elevation={0} style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Surface>
  );
}

function PaperField({
  error,
  contentStyle,
  placeholder,
  onFocus,
  onBlur,
  ...props
}: any) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const webAutofillStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: 'transparent',
        WebkitBackgroundClip: 'text',
        WebkitBoxShadow: '0 0 0 1000px transparent inset',
        WebkitTextFillColor: theme.colors.onSurface,
        caretColor: theme.colors.onSurface,
        transition: 'background-color 9999s ease-out 0s',
      } as any)
    : undefined;

  return (
    <View>
      <TextInput
        mode="outlined"
        style={createFormStyles(theme, false).input}
        error={Boolean(error)}
        activeOutlineColor={theme.colors.primary}
        contentStyle={[contentStyle, webAutofillStyle]}
        placeholder={focused ? placeholder : undefined}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...props}
      />
      <HelperError message={error} />
    </View>
  );
}

function HelperError({ message }: { message?: string }) {
  const theme = useTheme();
  if (!message) return null;
  return (
    <Text
      variant="bodySmall"
      style={createFormStyles(theme, false).helperText}
    >
      {message}
    </Text>
  );
}
