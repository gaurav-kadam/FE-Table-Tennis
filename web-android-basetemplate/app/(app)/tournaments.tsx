import React, { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Surface, Text, useTheme } from 'react-native-paper';

import { useTournaments } from '../../hooks/usetournaments';
import tournamentService from '../../services/tournament/tournamment.service';
import TournamentCardList from '@/components/tournaments/TournamentCardList';
import TournamentTable from '@/components/tournaments/TournamentTable';
import TournamentHeader from '@/components/tournaments/TournamentHeader';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { tokens } from '@/theme/token';
import { commonStyles } from '@/theme/commonStyles';

type NotifState = {
  visible: boolean;
  type: 'success' | 'error';
  title: string;
  message: string;
};
type ConfirmState = { visible: boolean; onConfirm: () => void };

export default function TournamentsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const isActive = filter === 'all' ? undefined : filter === 'active';
  const { tournaments, total, loading, error, reload } = useTournaments(isActive, undefined, page, rowsPerPage);
  const { created, updated } = useLocalSearchParams<{
    created?: string;
    updated?: string;
  }>();

  const [notif, setNotif] = useState<NotifState>({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });
  const [confirm, setConfirm] = useState<ConfirmState>({
    visible: false,
    onConfirm: () => {},
  });

  useEffect(() => setPage(0), [filter, search]);

  const handleRowsPerPageChange = (value: number) => {
    setRowsPerPage(value);
    setPage(0);
  };

  const showNotif = (
    type: NotifState['type'],
    title: string,
    message: string,
  ) => setNotif({ visible: true, type, title, message });

  useEffect(() => {
    if (created !== '1' && updated !== '1') return;
    reload();
    showNotif(
      'success',
      'Success',
      updated === '1'
        ? 'Tournament updated successfully.'
        : 'Tournament created successfully.',
    );
    router.setParams({ created: undefined, updated: undefined });
  }, [created, updated, reload]);

 const handleDelete = (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    showNotif('error', 'Missing ID', 'Tournament ID not found.');
    return;
  }

  const performDelete = async () => {
    try {
      await tournamentService.deleteTournament(id);
      reload();
      showNotif('success', 'Deleted', 'Tournament deleted successfully.');
    } catch {
      showNotif('error', 'Error', 'Failed to delete tournament.');
    }
  };

  setConfirm({ visible: true, onConfirm: performDelete });
};

 const openEditModal = (item: any) => {
  const id = Number(item.id);
  if (!Number.isInteger(id) || id <= 0) {
    showNotif('error', 'Missing ID', 'Tournament ID not found.');
    return;
  }

  router.push({
    pathname: '/create-tournament',
    params: { tournamentId: String(id) },
  });
};
  const handleViewTournament = (item: any) => {
  const id = Number(item.id);
  if (!Number.isInteger(id) || id <= 0) {
    showNotif('error', 'Missing ID', 'Tournament ID not found.');
    return;
  }

  router.push({
    pathname: '/tournament-details',
    params: { tournamentId: String(id) },
  });
};
  const handleAttachTournament = (tournament: any) => {
    const codeToMatch = tournament.tournament_code;
    if (!codeToMatch) {
      showNotif(
        'error',
        'Missing Code',
        'This tournament does not have a tournament code.',
      );
      return;
    }
    router.push({
      pathname: '/matches',
      params: { tournament_code: codeToMatch },
    });
  };

  const listContent = loading ? (
    <AppLoader label="Loading tournaments…" />
  ) : error ? (
    <View className="flex-1 items-center justify-center">
      <Text variant="bodyLarge" style={{ color: theme.colors.error }}>
        {String(error)}
      </Text>
    </View>
  ) : isMobile ? (
    <TournamentCardList
      tournaments={tournaments || []}
      filter={filter}
      search={search}
      total={total}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={setPage}
      onRowsPerPageChange={handleRowsPerPageChange}
      onView={handleViewTournament}
      onEdit={openEditModal}
      onDelete={handleDelete}
      onAttach={handleAttachTournament}
    />
  ) : (
    <TournamentTable
      tournaments={tournaments || []}
      filter={filter}
      search={search}
      total={total}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={setPage}
      onRowsPerPageChange={handleRowsPerPageChange}
      onView={handleViewTournament}
      onEdit={openEditModal}
      onDelete={handleDelete}
      onAttach={handleAttachTournament}
    />
  );

  return (
    <Surface
      elevation={0}
      style={[
        commonStyles.screen,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View
        className="shrink-0"
        style={{
          paddingHorizontal: isMobile
            ? tokens.spacing.md
            : tokens.spacing.lg,
        }}
      >
        <TournamentHeader
          isMobile={isMobile}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onAdd={() => router.push('/create-tournament')}
        />
      </View>

      {listContent}

      <NotificationModal
        visible={notif.visible}
        type={notif.type}
        title={notif.title}
        message={notif.message}
        onClose={() => setNotif((current) => ({ ...current, visible: false }))}
      />

      <NotificationModal
        visible={confirm.visible}
        type="confirm"
        title="Delete Tournament"
        message="Are you sure you want to delete this tournament?"
        confirmLabel="Delete"
        onClose={() =>
          setConfirm((current) => ({ ...current, visible: false }))
        }
        onConfirm={confirm.onConfirm}
      />
    </Surface>
  );
}
