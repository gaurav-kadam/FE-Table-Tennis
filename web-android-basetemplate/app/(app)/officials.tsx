import React, { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Surface, Text, useTheme } from 'react-native-paper';
import OfficialsCardList from '@/components/Officials/OfficialsCardList';
import OfficialsHeader from '@/components/Officials/OfficialsHeader';
import OfficialsTable from '@/components/Officials/OfficialsTable';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { commonStyles } from '@/theme/commonStyles';
import { useOfficials } from '../../hooks/useofficials';
import officialService from '../../services/official/official.service';
import { tokens } from '@/theme/token';

type NotifState = { visible: boolean; type: 'success' | 'error'; title: string; message: string };
type ConfirmState = { visible: boolean; onConfirm: () => void };

export default function OfficialsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < tokens.layout.breakpoints.tablet;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const { officials, total, loading, error, reload } = useOfficials({
    page,
    rowsPerPage,
    isActive: filter === 'all' ? undefined : filter === 'active',
  });
  const { created, updated } = useLocalSearchParams<{
    created?: string;
    updated?: string;
  }>();
  const [notif, setNotif] = useState<NotifState>({ visible: false, type: 'success', title: '', message: '' });
  const [confirm, setConfirm] = useState<ConfirmState>({ visible: false, onConfirm: () => {} });

  useEffect(() => setPage(0), [filter, search]);

  const handleRowsPerPageChange = (value: number) => {
    setRowsPerPage(value);
    setPage(0);
  };

  const showNotif = (type: 'success' | 'error', title: string, message: string) =>
    setNotif({ visible: true, type, title, message });

  useEffect(() => {
    if (created !== '1' && updated !== '1') return;
    reload();
    showNotif(
      'success',
      'Success',
      updated === '1'
        ? 'Official updated successfully.'
        : 'Official created successfully.',
    );
    router.setParams({ created: undefined, updated: undefined });
  }, [created, updated, reload]);

  const handleDelete = (officialId: number) => {
    const performDelete = async () => {
      try {
        await officialService.deleteOfficial(officialId);
        reload();
        showNotif('success', 'Deleted', 'Official deleted successfully.');
      } catch {
        showNotif('error', 'Error', 'Failed to delete official.');
      }
    };
    setConfirm({ visible: true, onConfirm: performDelete });
  };

  const openEditModal = (official: any) => {
    router.push({
      pathname: '/create-official',
      params: { officialId: String(official.id) },
    });
  };

  const listContent = loading ? (
    <AppLoader label="Loading officials…" />
  ) : error ? (
    <View style={[commonStyles.flex1, commonStyles.managementTableEmpty]}>
      <Text variant="bodyLarge" style={{ color: theme.colors.error }}>
        {String(error)}
      </Text>
    </View>
  ) : isMobile ? (
    <OfficialsCardList
      officials={officials || []}
      filter={filter}
      search={search}
      total={total}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={setPage}
      onRowsPerPageChange={handleRowsPerPageChange}
      onEdit={openEditModal}
      onDelete={handleDelete}
    />
  ) : (
    <OfficialsTable
      officials={officials || []}
      filter={filter}
      search={search}
      total={total}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={setPage}
      onRowsPerPageChange={handleRowsPerPageChange}
      onEdit={openEditModal}
      onDelete={handleDelete}
    />
  );

  return (
    <Surface
      elevation={0}
      style={[commonStyles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          commonStyles.noShrink,
          {
            paddingHorizontal: isMobile ? tokens.spacing.md : tokens.spacing.lg,
          },
        ]}
      >
        <OfficialsHeader
          isMobile={isMobile}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onAdd={() => router.push('/create-official')}
        />
      </View>

      {listContent}

      <NotificationModal
        visible={notif.visible}
        type={notif.type}
        title={notif.title}
        message={notif.message}
        onClose={() => setNotif(n => ({ ...n, visible: false }))}
      />

      <NotificationModal
        visible={confirm.visible}
        type="confirm"
        title="Delete Official"
        message="Are you sure you want to delete this official?"
        confirmLabel="Delete"
        onClose={() => setConfirm(c => ({ ...c, visible: false }))}
        onConfirm={confirm.onConfirm}
      />
    </Surface>
  );
}
