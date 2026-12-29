import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '../../theme/token';

import UserManagementCardList from '@/components/UserManagement/UserManagementCardList';
import UserManagementHeader from '@/components/UserManagement/UserManagementHeader';
import UserManagementTable from '@/components/UserManagement/UserManagementTable';
import AppLoader from '@/components/ui/AppLoader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { useUsers } from '@/hooks/useUsers';
import NotificationModal from '@/components/ui/NotificationModal';
import UserService from '@/services/users/user.Service';
type ConfirmState = { visible: boolean; onConfirm: () => void };
export default function UsersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  const [confirm, setConfirm] = useState<ConfirmState>({
  visible: false,
  onConfirm: () => {},
});
  const {
    users: masterUsersList,
    loading,
    error,
    reload: reloadUsers,
  } = useUsers({});

  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);

  useEffect(() => {
    const checkAccess = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) return;
      const user = JSON.parse(storedUser);
      const role = user?.role?.role_name || user?.role_name || user?.role;
      if (role !== 'Supervisor') {
        router.replace('/dashboard');
      }
    };
    checkAccess();
  }, [router]);

  const openCreateModal = () => {
    router.push('/create-user');
  };

  const openEditModal = (item: any) => {
    router.push({
      pathname: '/create-user',
      params: { userId: String(item.id) },
    });
  };

  
  const listContent = loading ? (
    <AppLoader label="Loading users…" />
  ) : error ? (
    <View style={styles.centered}>
      <Text variant="bodyLarge" style={{ color: theme.colors.error }}>
        {error}
      </Text>
    </View>
  ) : isMobile ? (
    <UserManagementCardList
      users={masterUsersList || []}
      filter={filter}
      search={search}
      onEdit={openEditModal}
      onDelete={(item : any) => {
        setSelectedUser(item);
        setConfirm((c) => ({ ...c, visible: true, onConfirm: () => {} }));
      }}
    />
  ) : (
    <UserManagementTable
      users={masterUsersList || []}
      filter={filter}
      search={search}
      onEdit={openEditModal}
      onDelete={(item : any) => {
        setSelectedUser(item);
        setConfirm((c) => ({ ...c, visible: true, onConfirm: () => {} }));
      }}
    />
  );

  return (
    <Surface
      elevation={0}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: isMobile
              ? tokens.spacing.md
              : tokens.spacing.lg,
          },
        ]}
      >
        <UserManagementHeader
          isMobile={isMobile}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onAdd={openCreateModal}
        />
      </View>

      {listContent}

     <NotificationModal
  visible={confirm.visible}
  type="confirm"
  title="Delete User"
  message="Are you sure you want to delete this user?"
  confirmLabel="Delete"
  onClose={() => setConfirm((c) => ({ ...c, visible: false }))}
  onConfirm={confirm.onConfirm}
/>
    </Surface>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  header: {
    flexShrink: 0,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
