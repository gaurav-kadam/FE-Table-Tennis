import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { ActivityIndicator, Button, PaperProvider, Surface, Text, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import type { BackendMatchEventResponse, Match, MatchScoreboardResponse, PlayerSlot } from '@/services/match/match.type';
import matchService from '@/services/match/match.service';
import { tokens } from '@/theme/token';
import TableTennisBoard from './TableTennisBoard';
import { TableTennisMatchProvider, useTableTennisMatch } from './TableTennisMatchContext';

function nameForSlot(match: Match, slot: PlayerSlot): string {
  const names = [match.player1_name, match.player2_name, match.player3_name, match.player4_name];
  return names[Number(slot.slice(-1)) - 1] || slot;
}

function backendEventDescription(event: BackendMatchEventResponse, match: Match): string {
  const details = event.details ?? {};
  if (event.event_type === 'RALLY') {
    const server = event.server ? nameForSlot(match, event.server) : 'Unknown';
    const receiver = event.receiver ? nameForSlot(match, event.receiver) : 'Unknown';
    return `${event.point_awarded_side?.replace('_', ' ') ?? 'Point'} · Server ${server} · Receiver ${receiver}`;
  }
  if (event.event_type === 'WARNING' || event.event_type === 'PENALTY') {
    const participant = event.participant_slot ? nameForSlot(match, event.participant_slot) : 'Unknown participant';
    const reason = typeof details.reason === 'string' ? details.reason : '';
    return event.event_type === 'PENALTY'
      ? `${participant} penalized; ${event.point_awarded_side?.replace('_', ' ') ?? 'no side'} awarded · ${reason}`
      : `${participant} · ${reason}`;
  }
  if (event.event_type === 'CHANGE_OF_END') return String(details.trigger ?? 'Change of end').replaceAll('_', ' ').toLowerCase();
  if (event.event_type === 'EXPEDITE_ACTIVATED') return `Expedite activated · ${String(details.activation_reason ?? '').replaceAll('_', ' ').toLowerCase()}`;
  if (event.event_type === 'ORDER_CORRECTION') {
    const correction = details.correction;
    if (typeof correction === 'object' && correction !== null && !Array.isArray(correction)) {
      const values = correction as Record<string, unknown>;
      const describe = (value: unknown) => typeof value === 'string' && /^PLAYER[1-4]$/.test(value)
        ? nameForSlot(match, value as PlayerSlot) : String(value ?? '');
      return values.correction_type === 'ENDS' ? 'Table ends corrected'
        : `Order corrected · ${describe(values.expected_server)} / ${describe(values.expected_receiver)} → ${describe(values.actual_server)} / ${describe(values.actual_receiver)}`;
    }
    return 'Order corrected';
  }
  return 'Let recorded';
}

function BackendCompletedMatchView({ scoreboard, events, localError, snapshotError }: {
  scoreboard: MatchScoreboardResponse;
  events: BackendMatchEventResponse[] | null;
  localError: string;
  snapshotError: string;
}) {
  const theme = useTheme();
  const match = scoreboard.match;
  const side1Names = match.match_type === 'DOUBLES' ? `${match.player1_name} / ${match.player2_name}` : match.player1_name;
  const side2Names = match.match_type === 'DOUBLES' ? `${match.player3_name ?? ''} / ${match.player4_name ?? ''}` : match.player2_name;
  return <ScrollView contentContainerStyle={{ flexGrow: 1, padding: tokens.spacing.lg, gap: tokens.spacing.md }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing.sm }}>
      <View><Text variant="headlineSmall">Table Tennis · Match {match.id}</Text><Text variant="bodyMedium">{match.match_type} · Best of {match.best_of} · Completed</Text></View>
      <Button mode="outlined" onPress={() => router.back()}>Back</Button>
    </View>
    {localError ? <Surface style={{ padding: tokens.spacing.md }}><Text variant="bodyMedium" style={{ color: theme.colors.error }}>{localError} The backend result is shown read-only; local data was not replaced.</Text></Surface> : null}
    <Surface style={{ padding: tokens.spacing.md, gap: tokens.spacing.sm }}>
      <Text variant="titleLarge">Completed match · Read only</Text>
      <Text variant="bodyLarge">Side 1: {side1Names}</Text>
      <Text variant="bodyLarge">Side 2: {side2Names}</Text>
      <Text variant="titleMedium">Winner: {scoreboard.match_winner?.replace('_', ' ') ?? 'Unavailable'} · Games {scoreboard.side1_games_won}-{scoreboard.side2_games_won}</Text>
    </Surface>
    <Surface style={{ padding: tokens.spacing.md, gap: tokens.spacing.xs }}>
      <Text variant="titleMedium">Completed games</Text>
      {scoreboard.completed_games.length ? scoreboard.completed_games.map((game) => <Text key={game.game_number}>Game {game.game_number}: {game.side1_points}-{game.side2_points} · {game.game_winner.replace('_', ' ')} won</Text>) : <Text>Backend returned no completed game scores.</Text>}
    </Surface>
    <Surface style={{ padding: tokens.spacing.md, gap: tokens.spacing.sm }}>
      <Text variant="titleMedium">Match event history</Text>
      {events === null ? <Text style={{ color: theme.colors.error }}>{snapshotError || 'Backend event history is unavailable.'}</Text>
        : events.length ? events.map((event) => <View key={event.id} style={{ paddingVertical: tokens.spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.colors.outlineVariant }}>
          <Text variant="titleSmall">#{event.event_number} · {event.event_type}{event.game_number ? ` · Game ${event.game_number}` : ''}</Text>
          <Text variant="bodyMedium">{backendEventDescription(event, match)}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{new Date(event.recorded_at).toLocaleString()}</Text>
        </View>) : <Text>No backend events were recorded.</Text>}
    </Surface>
    <Text variant="bodySmall" style={{ textAlign: 'center' }}>This backend completed match cannot be scored, undone, or finalized from this screen.</Text>
  </ScrollView>;
}

function LiveContent() {
  const baseTheme = useTheme();
  const theme = {
    ...baseTheme,
    dark: true,
    colors: {
      ...baseTheme.colors,
      primary: '#3D7BFF', onPrimary: '#FFFFFF',
      secondary: '#20C7B7', onSecondary: '#031A25',
      tertiary: '#12C8A0', onTertiary: '#03231D',
      background: '#061226', onBackground: '#F4F7FC',
      surface: '#081A30', onSurface: '#F4F7FC',
      surfaceVariant: '#102743', onSurfaceVariant: '#A9BAD0',
      outline: '#2F4E70', outlineVariant: '#203C5C',
      error: '#FF5D74', onError: '#FFFFFF',
    },
  };
  const { width } = useWindowDimensions();
  const isWide = width >= 1000;
  const [elapsedFromTimer, setElapsedFromTimer] = useState('00:00');
  const reportElapsed = useCallback((elapsed: string) => setElapsedFromTimer(elapsed), []);
  const {
    state, loading, error, localStateMissing, nextGame, canScore, backendMatch, backendScoreboard, backendEvents,
    backendSnapshotError, backendReconciliationError, backendStatus, backendUnavailable, backendLoading,
    finalize, reconcileFinalization, finalizationError, finalizationRetrySafe, finalizationInProgress, canFinalize,
  } = useTableTennisMatch();
  if (loading || (!state && backendLoading)) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator /><Text>Restoring match…</Text></View>;

  if (!state && backendScoreboard?.status === 'COMPLETED') {
    return <BackendCompletedMatchView scoreboard={backendScoreboard} events={backendEvents} localError={error} snapshotError={backendSnapshotError} />;
  }
  if (!state) {
    const recoveryMessage = error || (backendUnavailable
      ? 'The backend is unavailable and no valid local match state is saved. Match recovery is unavailable.'
      : backendStatus === 'LIVE'
        ? 'This match is LIVE, but this device has no saved scoring state. The backend does not store live points or serving state, so recovery is unavailable.'
        : backendStatus === 'COMPLETED'
          ? backendScoreboard ? 'Match details and scoreboard disagree about completion status. The completed result cannot be safely restored.' : 'The backend reports a completed match, but its scoreboard could not be loaded.'
          : localStateMissing ? 'No local match state is saved for this match. Match recovery is unavailable.' : 'Live match state is unavailable.');
    return <View style={{ flex: 1, justifyContent: 'center', padding: tokens.spacing.lg, gap: tokens.spacing.md }}><Text variant="titleMedium" style={{ color: theme.colors.error }}>{recoveryMessage}</Text><Button onPress={() => router.back()}>Back to matches</Button></View>;
  }

  const backendCompleted = backendStatus === 'COMPLETED';
  const completedScoreboard = backendScoreboard?.status === 'COMPLETED' ? backendScoreboard : null;
  const shownGames = completedScoreboard ? completedScoreboard.completed_games : state.completedGames;
  const shownSide1Games = completedScoreboard ? completedScoreboard.side1_games_won : state.gamesWon.SIDE_1;
  const shownSide2Games = completedScoreboard ? completedScoreboard.side2_games_won : state.gamesWon.SIDE_2;
  const shownWinner = completedScoreboard ? completedScoreboard.match_winner : state.matchWinner;
  const screenContent = <>
    <Surface elevation={1} style={{ paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.md, backgroundColor: theme.colors.surface }}>
      <View style={{ minHeight: 42, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
          <Button compact onPress={() => router.back()}>← Back</Button>
          <Text variant="titleMedium" style={{ fontWeight: '800', letterSpacing: 0.4 }}>TABLE TENNIS — {state.matchType}</Text>
          <Text variant="bodyMedium">Match {state.matchId} · Best of {state.bestOf}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Elapsed</Text>
          <Text variant="titleMedium" style={{ color: theme.colors.primary, fontWeight: '800' }}>{elapsedFromTimer}</Text>
          <Text variant="labelMedium" style={{ color: theme.colors.primary, fontWeight: '700' }}>{state.finalizationStatus === 'FINALIZATION_CONFIRMED' ? 'RESULT SAVED' : 'LOCAL AUTO-SAVE'} · {state.status}</Text>
        </View>
      </View>
    </Surface>
    {backendUnavailable && state.startConfirmation === 'LIVE_CONFIRMED' && <Surface style={{ padding: tokens.spacing.md }}><Text variant="titleMedium">Backend connection unavailable. Restored from this device’s saved live state.</Text></Surface>}
    {backendSnapshotError && <Surface style={{ padding: tokens.spacing.md }}><Text variant="bodyMedium" style={{ color: theme.colors.error }}>{backendSnapshotError} Saved local match data remains available.</Text></Surface>}
    {backendReconciliationError && <Surface style={{ padding: tokens.spacing.md }}><Text variant="bodyMedium" style={{ color: theme.colors.error }}>{backendReconciliationError}</Text></Surface>}
    {backendLoading && state.startConfirmation === 'LIVE_CONFIRMED' && <Text>Checking backend match status… Scoring is paused until the check completes.</Text>}
    {state.startConfirmation === 'PREPARED' && <Surface style={{ padding: tokens.spacing.md }}><Text variant="titleMedium">This match has not been confirmed LIVE by the backend. Scoring is unavailable.</Text></Surface>}
    {!backendUnavailable && !backendLoading && backendStatus === 'SCHEDULED' && state.startConfirmation === 'LIVE_CONFIRMED' && <Surface style={{ padding: tokens.spacing.md }}><Text variant="titleMedium">Backend still reports SCHEDULED. Scoring is paused; return to matches to retry starting.</Text></Surface>}
    {(state.status === 'COMPLETED' || state.backendCompleted || backendCompleted) ? <Surface style={{ padding: tokens.spacing.md, gap: tokens.spacing.sm }}><Text variant="titleLarge">Match complete</Text><Text variant="bodyLarge">Winner: {shownWinner?.replace('_', ' ') || backendMatch?.match_winner?.replace('_', ' ') || 'Not available'} · Games {shownSide1Games}-{shownSide2Games}</Text>
      {state.finalizationStatus === 'FINALIZATION_CONFIRMED' && <Text variant="bodyMedium">Final result confirmed by the backend.</Text>}
      {state.status === 'COMPLETED' && !state.backendCompleted && state.finalizationStatus !== 'FINALIZATION_CONFIRMED' && !backendCompleted && <Button mode="contained" disabled={!canFinalize} loading={finalizationInProgress} onPress={() => { void finalize(); }}>{state.finalizationStatus === 'FINALIZATION_PENDING' ? (finalizationRetrySafe ? 'Retry finalization' : 'Finalization pending') : 'Finalize match'}</Button>}
      {state.finalizationStatus === 'FINALIZATION_PENDING' && !finalizationRetrySafe && <Button mode="outlined" disabled={finalizationInProgress} loading={finalizationInProgress} onPress={() => { void reconcileFinalization(); }}>Check backend status</Button>}
      {finalizationError && <Text variant="bodyMedium" style={{ color: theme.colors.error }}>{finalizationError}</Text>}
    </Surface> : null}
    {state.awaitingNextGame && <Surface style={{ padding: tokens.spacing.md, alignItems: 'center', gap: tokens.spacing.sm }}><Text variant="titleMedium">Game {state.currentGame - 1} complete</Text><Button mode="contained" disabled={!canScore} onPress={() => { void nextGame(); }}>Start Game {state.currentGame}</Button></Surface>}
    <TableTennisBoard completedGames={shownGames} onElapsedChange={reportElapsed} />
    {(state.status === 'COMPLETED' || state.backendCompleted || backendCompleted) && <Text variant="titleMedium" style={{ textAlign: 'center' }}>Scoring is locked for this completed match.</Text>}
  </>;

  return <PaperProvider theme={theme}>{isWide
    ? <View style={{ flex: 1, padding: tokens.spacing.sm, gap: tokens.spacing.sm }}>{screenContent}</View>
    : <ScrollView contentContainerStyle={{ flexGrow: 1, padding: tokens.spacing.md, gap: tokens.spacing.md }}>{screenContent}</ScrollView>}
  </PaperProvider>;
}

export default function TableTennisLiveScreen({ matchId }: { matchId: number }) {
  const [match, setMatch] = useState<Match | null>(null);
  const [scoreboard, setScoreboard] = useState<MatchScoreboardResponse | null>(null);
  const [backendEvents, setBackendEvents] = useState<BackendMatchEventResponse[] | null>(null);
  const [backendSnapshotError, setBackendSnapshotError] = useState('');
  const [backendLoading, setBackendLoading] = useState(true);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    setBackendLoading(true);
    setMatch(null);
    setScoreboard(null);
    setBackendEvents(null);
    setBackendSnapshotError('');
    Promise.allSettled([
      matchService.getMatchById(matchId),
      matchService.getMatchScoreboard(matchId),
      matchService.getMatchEvents(matchId),
    ]).then(([matchResult, scoreboardResult, eventsResult]) => {
      if (!active) return;
      const matchResponse = matchResult.status === 'fulfilled' ? matchResult.value : null;
      const scoreboardResponse = scoreboardResult.status === 'fulfilled' ? scoreboardResult.value : null;
      const eventsResponse = eventsResult.status === 'fulfilled' ? eventsResult.value : null;
      const matchData = matchResponse?.success && matchResponse.data?.id === matchId ? matchResponse.data : null;
      const scoreboardData = scoreboardResponse?.success && scoreboardResponse.data?.match.id === matchId ? scoreboardResponse.data : null;
      const eventsData = eventsResponse?.success && Array.isArray(eventsResponse.data) ? eventsResponse.data : null;
      setScoreboard(scoreboardData);
      setBackendEvents(eventsData);
      setMatch(matchData ?? scoreboardData?.match ?? null);
      setBackendUnavailable(!matchData && !scoreboardData);
      const errors: string[] = [];
      if (matchResponse?.success && matchResponse.data && !matchData) errors.push('Backend match details returned a different match ID.');
      if (scoreboardResponse?.success && scoreboardResponse.data && !scoreboardData) errors.push('Backend scoreboard returned a different match ID.');
      if (!scoreboardData) errors.push('Backend scoreboard could not be loaded.');
      if (!eventsData) errors.push('Backend event history could not be loaded.');
      if (matchData?.status === 'COMPLETED' && scoreboardData?.status !== 'COMPLETED') errors.push('Match details and scoreboard disagree about completion status.');
      setBackendSnapshotError(errors.join(' '));
    }).catch(() => {
      if (active) {
        setBackendUnavailable(true);
        setBackendSnapshotError('Backend match data is unavailable.');
      }
    }).finally(() => { if (active) setBackendLoading(false); });
    return () => { active = false; };
  }, [matchId]);

  return <TableTennisMatchProvider matchId={matchId} match={match} scoreboard={scoreboard} backendEvents={backendEvents} backendSnapshotError={backendSnapshotError} backendUnavailable={backendUnavailable} backendLoading={backendLoading}>
    <LiveContent />
  </TableTennisMatchProvider>;
}
