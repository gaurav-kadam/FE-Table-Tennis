import { useState } from 'react';
import { Menu, TextInput } from 'react-native-paper';

import { USER_MODAL_COPY } from '@/constants/user';

type Role = {
  role_id: number;
  role_name: string;
};

type UserRoleSelectProps = {
  value: string;
  onChange: (value: string) => void;
  roles?: Role[];
  error?: boolean;
};

export default function UserRoleSelect({
  value,
  onChange,
  roles = [],
  error = false,
}: UserRoleSelectProps) {
  const [open, setOpen] = useState(false);
  const selected = roles.find((role) => String(role.role_id) === value);

  return (
    <Menu
      visible={open}
      onDismiss={() => setOpen(false)}
      anchor={
        <TextInput
          mode="outlined"
          label={USER_MODAL_COPY.roleLabel}
          value={selected?.role_name ?? ''}
          placeholder={USER_MODAL_COPY.rolePlaceholder}
          editable={false}
          error={error}
          onPressIn={() => setOpen(true)}
          right={<TextInput.Icon icon="menu-down" onPress={() => setOpen(true)} />}
        />
      }
    >
      {roles.map((role) => (
        <Menu.Item
          key={role.role_id}
          title={role.role_name}
          onPress={() => {
            onChange(String(role.role_id));
            setOpen(false);
          }}
        />
      ))}
    </Menu>
  );
}
