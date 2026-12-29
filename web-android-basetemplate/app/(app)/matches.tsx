import React, { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Dialog, Portal, Surface, Text, useTheme } from 'react-native-paper';
import MatchCardList from '@/components/Matches listing/MatchCardList';
import MatchesHeader from '@/components/Matches listing/MatchesHeader';
import MatchTable from '@/components/Matches listing/MatchTable';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { commonStyles } from '@/theme/commonStyles';
import { useAuth } from '@/context/AuthContext';
import { useMatches } from '@/hooks/usematches';
import matchService from '@/services/match/match.service';
import type { Match, MatchApiResponse } from '@/services/match/match.type';
import { tokens } from '@/theme/token';
import { getNormalizedRole } from '@/utils/roles';
import { confirmLiveState, prepareLiveState } from '@/components/match/table-tennis/TableTennisMatchContext';

type NotifState = { visible: boolean; type: 'success' | 'error'; title: string; message: string };
type ConfirmState = { visible: boolean; onConfirm: () => void };
const errorMessage = (error: unknown): string | undefined => error instanceof Error ? error.message : undefined;

export default function MatchesScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const role = getNormalizedRole(user);
  const isManager = role === 'admin' || role === 'supervisor';
  const canStartMatch = role === 'admin' || role === 'scorer';
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [detailMatch, setDetailMatch] = useState<Match | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [notif, setNotif] = useState<NotifState>({ visible: false, type: 'success', title: '', message: '' });
  const [confirm, setConfirm] = useState<ConfirmState>({ visible: false, onConfirm: () => {} });
  const { created, updated, tournament_code } = useLocalSearchParams<{ created?: string; updated?: string; tournament_code?: string }>();
  const completionFilter = filter === 'active' ? false : filter === 'inactive' ? true : undefined;
  const { matches, total, loading, error, reload } = useMatches(completionFilter, search, page, rowsPerPage);

  useEffect(() => setPage(0), [filter, search]);
  useEffect(() => {
    if (created !== '1' && updated !== '1') return;
    void reload();
    setNotif({ visible: true, type: 'success', title: 'Success', message: created === '1' ? 'Match created successfully.' : 'Match updated successfully.' });
    router.setParams({ created: undefined, updated: undefined });
  }, [created, updated, reload]);

  const showError = (title: string, message: string) => setNotif({ visible: true, type: 'error', title, message });
  const handleStartMatch = async (match: Match) => {
    if (match.status !== 'SCHEDULED') return;
    try {
      const detailResponse: MatchApiResponse<Match> = await matchService.getMatchById(match.id);
      const details = detailResponse.data;
      if (!details) throw new Error('Match details were not returned by the backend.');
      if (details.status === 'LIVE') {
        await confirmLiveState(match.id);
        await reload();
        router.push({ pathname: '/MatchScreen', params: { matchId: String(match.id) } });
        return;
      }
      if (details.status !== 'SCHEDULED') throw new Error('Only a scheduled match can be started.');
      await prepareLiveState(details);
      let updateResponse: MatchApiResponse<Match> | null = null;
      let updateError: unknown;
      try {
        updateResponse = await matchService.updateMatch(match.id, { status: 'LIVE' });
      } catch (error: unknown) {
        updateError = error;
      }
      const updatedMatch = updateResponse?.data ?? null;
      if (updatedMatch?.status === 'LIVE') {
        await confirmLiveState(match.id);
        await reload();
        router.push({ pathname: '/MatchScreen', params: { matchId: String(match.id) } });
        return;
      }

      let reconciledMatch: Match;
      try {
        const reconciledResponse: MatchApiResponse<Match> = await matchService.getMatchById(match.id);
        if (!reconciledResponse.data) throw new Error('Backend status could not be read.');
        reconciledMatch = reconciledResponse.data;
      } catch {
        throw new Error(errorMessage(updateError) || 'Start result is uncertain. Prepared state was preserved; retry after reconnecting.');
      }
      if (reconciledMatch.status === 'LIVE') {
        await confirmLiveState(match.id);
        await reload();
        router.push({ pathname: '/MatchScreen', params: { matchId: String(match.id) } });
        return;
      }
      if (reconciledMatch.status === 'SCHEDULED') {
        throw new Error(errorMessage(updateError) || 'Backend still reports SCHEDULED. Prepared state was preserved for a safe retry.');
      }
      throw new Error('The backend reports this match is no longer eligible to start.');
    } catch (err: unknown) {
      showError('Unable to start match', errorMessage(err) || 'Only a scheduled match can be started.');
    }
  };
  const handleOpenLive = (match: Match) => router.push({ pathname: '/MatchScreen', params: { matchId: String(match.id) } });
  const handleViewDetails = async (match: Match) => {
    setDetailMatch(null); setDetailError(''); setDetailLoading(true);
    try {
      const response: any = await matchService.getMatchById(match.id);
      setDetailMatch(response?.data ?? response);
    } catch (err: any) {
      setDetailError(err?.response?.data?.message || 'Failed to load match details.');
    } finally { setDetailLoading(false); }
  };
  const handleDelete = (id: number) => setConfirm({ visible: true, onConfirm: async () => {
    try { await matchService.deleteMatch(id); await reload(); setNotif({ visible: true, type: 'success', title: 'Deleted', message: 'Match deleted successfully.' }); }
    catch { showError('Error', 'Failed to delete match.'); }
    finally { setConfirm({ visible: false, onConfirm: () => {} }); }
  } });
  const changeRowsPerPage = (value: number) => { setRowsPerPage(value); setPage(0); };

  const listProps = { matches, filter, search, total, page, rowsPerPage, onPageChange: setPage, onRowsPerPageChange: changeRowsPerPage, onDelete: isManager ? handleDelete : undefined, onStartMatch: canStartMatch ? handleStartMatch : undefined, onOpenLive: canStartMatch ? handleOpenLive : undefined, onViewDetails: handleViewDetails };
  return <Surface elevation={0} style={[commonStyles.screen, { backgroundColor: theme.colors.background }]}>
    <View style={{ paddingHorizontal: isMobile ? tokens.spacing.md : tokens.spacing.lg }}>
      <MatchesHeader isMobile={isMobile} filter={filter} onFilterChange={setFilter} search={search} onSearchChange={setSearch} onAdd={isManager ? () => router.push({ pathname: '/create-match', params: tournament_code ? { tournament_code } : {} }) : undefined} />
    </View>
    {loading ? <AppLoader label="Loading matches…" /> : error ? <View style={[commonStyles.flex1, commonStyles.managementTableEmpty]}><Text variant="bodyLarge" style={{ color: theme.colors.error }}>{error}</Text></View> : isMobile ? <MatchCardList {...listProps} /> : <MatchTable {...listProps} />}
    <NotificationModal visible={notif.visible} type={notif.type} title={notif.title} message={notif.message} onClose={() => setNotif((current) => ({ ...current, visible: false }))} />
    <NotificationModal visible={confirm.visible} type="confirm" title="Delete Match" message="Are you sure you want to delete this match?" confirmLabel="Delete" onClose={() => setConfirm((current) => ({ ...current, visible: false }))} onConfirm={confirm.onConfirm} />
    <Portal><Dialog visible={detailLoading || Boolean(detailMatch) || Boolean(detailError)} onDismiss={() => { setDetailMatch(null); setDetailError(''); }}>
      <Dialog.Title>Match Details</Dialog.Title>
      <Dialog.ScrollArea><View style={{ paddingVertical: tokens.spacing.sm, gap: tokens.spacing.sm }}>
        {detailLoading ? <AppLoader label="Loading match details…" /> : detailError ? <Text style={{ color: theme.colors.error }}>{detailError}</Text> : detailMatch ? <>
          <Text>Match {detailMatch.match_no || detailMatch.id} · {detailMatch.match_type} · Best of {detailMatch.best_of}</Text>
          <Text>Status: {detailMatch.status}</Text>
          <Text>Side 1: {[detailMatch.player1_name, detailMatch.player2_name].filter(Boolean).join(' / ')}</Text>
          <Text>Side 2: {[detailMatch.player3_name, detailMatch.player4_name].filter(Boolean).join(' / ')}</Text>
          {detailMatch.status === 'COMPLETED' && <Text>Result: {detailMatch.side1_games_won}-{detailMatch.side2_games_won} · {detailMatch.match_winner?.replace('_', ' ') || 'Winner unavailable'}</Text>}
          <Text>Date / time: {[detailMatch.match_date, detailMatch.match_time].filter(Boolean).join(' · ') || 'Not scheduled'}</Text>
          <Text>Court: {detailMatch.court_no || '—'}</Text>
        </> : null}
      </View></Dialog.ScrollArea><Dialog.Actions><Button onPress={() => { setDetailMatch(null); setDetailError(''); }}>Close</Button></Dialog.Actions>
    </Dialog></Portal>
  </Surface>;
}
