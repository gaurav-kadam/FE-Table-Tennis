

import React, { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Surface, useTheme } from 'react-native-paper';

import TeamCardList from '@/components/Teams/TeamCardList';
import TeamHeader from '@/components/Teams/TeamHeader';
import TeamTable from '@/components/Teams/TeamTable';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import type { Team } from '@/services/team/team.type';
import type { Tournament } from '@/services/tournament/tournament.type';
import tournamentService from '@/services/tournament/tournamment.service';
import { commonStyles } from '@/theme/commonStyles';

import { useTeams } from '../../hooks/useteams';
import teamService from '../../services/team/team.service';
import { tokens } from '../../theme/token';

type NotifState = { visible: boolean; type: 'success' | 'error'; title: string; message: string };
type ConfirmState = { visible: boolean; onConfirm: () => void };
type TournamentSummary = Pick<Tournament, 'id' | 'tournament_name'>;
type TournamentPage = { items: TournamentSummary[]; total_pages: number };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isTournamentSummary = (value: unknown): value is TournamentSummary =>
  isRecord(value) && typeof value.id === 'number' &&
  typeof value.tournament_name === 'string';

function readTournamentPage(response: unknown): TournamentPage {
  if (!isRecord(response) || response.success !== true || !isRecord(response.data) ||
      !Array.isArray(response.data.items) || typeof response.data.total_pages !== 'number') {
    throw new Error('Invalid tournaments response.');
  }
  const items = response.data.items;
  if (!items.every(isTournamentSummary)) {
    throw new Error('Invalid tournament data.');
  }
  return {
    items: items.filter(isTournamentSummary),
    total_pages: response.data.total_pages,
  };
}

export default function TeamsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < tokens.layout.breakpoints.tablet;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [tournamentNames, setTournamentNames] = useState<Record<number, string>>({});

  const { teams, total, loading, error, reload } = useTeams({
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

  useEffect(() => {
    let active = true;
    const loadTournamentNames = async () => {
      try {
        const pageSize = 100;
        const first = readTournamentPage(
          await tournamentService.getTournaments({ page: 1, page_size: pageSize }),
        );
        const tournaments = [...first.items];
        for (let page = 2; page <= first.total_pages; page += 1) {
          const next = readTournamentPage(
            await tournamentService.getTournaments({ page, page_size: pageSize }),
          );
          tournaments.push(...next.items);
        }
        if (active) {
          setTournamentNames(Object.fromEntries(
            tournaments.map((tournament) => [tournament.id, tournament.tournament_name]),
          ));
        }
      } catch {
        // Team rows still render the stored numeric tournament ID as a fallback.
      }
    };
    void loadTournamentNames();
    return () => { active = false; };
  }, []);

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
        ? 'Team updated successfully.'
        : 'Team registered successfully.',
    );
    router.setParams({ created: undefined, updated: undefined });
  }, [created, updated, reload]);

const handleDelete = (teamId: number) => {
      const performDelete = async () => {
      try {
        await teamService.deleteTeam(teamId);
        await reload();
        showNotif('success', 'Deleted', 'Team deleted successfully.');
      } catch {
        showNotif('error', 'Error', 'Failed to delete team.');
      }
    };
    setConfirm({ visible: true, onConfirm: performDelete });
  };

  const openEditModal = (team: Team) => {
    router.push({
      pathname: '/create-team',
      params: { team_id: String(team.id) },
    });
  };

  const listContent = loading ? (
    <AppLoader label="Loading teams…" />
  ) : error ? (
    <View />
  ) : isMobile ? (
    <TeamCardList
      teams={teams}
      tournamentNames={tournamentNames}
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
    <TeamTable
      teams={teams}
      tournamentNames={tournamentNames}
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
        <TeamHeader
          isMobile={isMobile}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onAdd={() => router.push('/create-team')}
        />
      </View>

      {listContent}

      <NotificationModal
        visible={Boolean(error)}
        type="error"
        title="Unable to Load Teams"
        message={error ?? ''}
        onClose={reload}
      />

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
        title="Delete Team"
        message="Are you sure you want to delete this team?"
        confirmLabel="Delete"
        onClose={() => setConfirm(c => ({ ...c, visible: false }))}
        onConfirm={confirm.onConfirm}
      />
    </Surface>
  );
}
