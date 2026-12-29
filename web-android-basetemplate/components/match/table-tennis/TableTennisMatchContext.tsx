import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { BackendMatchEventResponse, Match, MatchScoreboardResponse, MatchStatus, Side } from '@/services/match/match.type';
import matchService from '@/services/match/match.service';
import { buildMatchFinalizationRequest, verifyMatchFinalizationResponse } from '@/services/match/finalizationPayload';
import { awardPoint, confirmLiveStart, createTableTennisState, getUndoBlockReason, isDecidingGame, markBackendCompleted, recordExpedite, recordLet, recordOrderCorrection, recordPenalty, recordWarning, startNextGame, undoPoint, validateSavedState } from '@/services/match/tableTennisScoring';
import type { ExpediteReason, TableTennisState } from '@/services/match/tableTennisScoring';
import type { PlayerSlot } from '@/services/match/match.type';

const keyFor = (id: number) => `table-tennis-live-match:${id}`;
const errorMessage = (error: unknown): string | undefined => error instanceof Error ? error.message : undefined;
type ReconciliationResult = 'CONFIRMED' | 'SAFE_TO_RETRY' | 'UNRESOLVED';
type BackendSnapshot = { scoreboard: MatchScoreboardResponse; events: BackendMatchEventResponse[] };
type ContextValue = { state: TableTennisState | null; loading: boolean; error: string; localStateMissing: boolean; point: (side: Side) => Promise<void>; undo: () => Promise<void>; nextGame: () => Promise<void>; letPoint: () => Promise<void>; warning: (slot: PlayerSlot, reason: string) => Promise<void>; penalty: (slot: PlayerSlot, reason: string) => Promise<void>; correction: (correction: Record<string, unknown>) => Promise<void>; expedite: (reason: ExpediteReason) => Promise<void>; finalize: () => Promise<void>; reconcileFinalization: () => Promise<ReconciliationResult>; finalizationError: string; finalizationRetrySafe: boolean; finalizationInProgress: boolean; canFinalize: boolean; canScore: boolean; canUndo: boolean; undoBlockReason: string | null; backendMatch: Match | null; backendScoreboard: MatchScoreboardResponse | null; backendEvents: BackendMatchEventResponse[] | null; backendSnapshotError: string; backendReconciliationError: string; backendStatus: Match['status'] | null; backendUnavailable: boolean; backendLoading: boolean };
const Context = createContext<ContextValue | null>(null);

function normalizeSavedState(state: TableTennisState): TableTennisState {
  const normalizeSnapshot = (snapshot: TableTennisState['history'][number]) => ({
    ...snapshot,
    startConfirmation: snapshot.startConfirmation ?? 'PREPARED',
    backendCompleted: snapshot.backendCompleted ?? false,
  });
  return {
    ...state,
    startConfirmation: state.startConfirmation ?? 'PREPARED',
    backendCompleted: state.backendCompleted ?? false,
    finalizationStatus: state.finalizationStatus ?? 'NOT_STARTED',
    events: state.events ?? [],
    nextEventId: state.nextEventId ?? Math.max(0, ...(state.events ?? []).map((event) => event.local_id)) + 1,
    historyEventIds: state.historyEventIds ?? state.history.map(() => []),
    matchStartedAt: state.matchStartedAt ?? null,
    history: state.history.map(normalizeSnapshot),
  };
}

async function fetchFinalizationBackendState(matchId: number): Promise<{ scoreboard: MatchScoreboardResponse; events: BackendMatchEventResponse[] }> {
  const [scoreboardResponse, eventsResponse] = await Promise.all([
    matchService.getMatchScoreboard(matchId),
    matchService.getMatchEvents(matchId),
  ]);
  const scoreboardEnvelope = scoreboardResponse;
  const eventsEnvelope = eventsResponse;
  if (!scoreboardEnvelope?.success || !scoreboardEnvelope.data || !eventsEnvelope?.success || !Array.isArray(eventsEnvelope.data)) {
    throw new Error('The backend did not return a complete scoreboard and event history.');
  }
  return { scoreboard: scoreboardEnvelope.data, events: eventsEnvelope.data };
}

function hasNoPersistedFinalResult(scoreboard: MatchScoreboardResponse, events: BackendMatchEventResponse[]): boolean {
  return scoreboard.status === 'LIVE' && Array.isArray(scoreboard.completed_games) && scoreboard.completed_games.length === 0 &&
    scoreboard.side1_games_won === 0 && scoreboard.side2_games_won === 0 && scoreboard.match_winner === null && events.length === 0;
}

function localCompletedScoreIsConsistent(state: TableTennisState): boolean {
  const lastGame = state.completedGames[state.completedGames.length - 1];
  return state.status === 'COMPLETED' && lastGame !== undefined && state.currentGame === lastGame.game_number &&
    state.points.SIDE_1 === lastGame.side1_points && state.points.SIDE_2 === lastGame.side2_points;
}

export async function saveLiveState(state: TableTennisState): Promise<void> {
  await AsyncStorage.setItem(keyFor(state.matchId), JSON.stringify(state));
}

export async function prepareLiveState(match: Match): Promise<TableTennisState> {
  const existing = await AsyncStorage.getItem(keyFor(match.id));
  if (existing !== null) {
    let saved: unknown;
    try { saved = JSON.parse(existing); } catch { throw new Error('Existing live match data is corrupted and was preserved.'); }
    if (!validateSavedState(saved, match.id) || saved.matchType !== match.match_type || saved.bestOf !== match.best_of) throw new Error('Existing live match data failed validation and was preserved.');
    const normalized = normalizeSavedState(saved);
    await saveLiveState(normalized);
    return normalized;
  }
  if (!match.serving_state) throw new Error('Initial serving state is unavailable; the match cannot be started safely.');
  const state = createTableTennisState(match, match.serving_state);
  await saveLiveState(state);
  return state;
}

export async function loadLiveState(matchId: number): Promise<TableTennisState | null> {
  const stored = await AsyncStorage.getItem(keyFor(matchId));
  if (stored === null) return null;
  let parsed: unknown;
  try { parsed = JSON.parse(stored); } catch { throw new Error('Saved live match data is corrupted. It was preserved and not replaced.'); }
  if (!validateSavedState(parsed, matchId)) throw new Error('Saved live match data failed validation. It was preserved and not replaced.');
  return normalizeSavedState(parsed);
}

export async function confirmLiveState(matchId: number): Promise<TableTennisState> {
  const existing = await loadLiveState(matchId);
  if (!existing) throw new Error('Prepared live match state is missing.');
  const confirmed = confirmLiveStart(existing);
  await saveLiveState(confirmed);
  return confirmed;
}

export function TableTennisMatchProvider({ matchId, match, scoreboard, backendEvents, backendSnapshotError, backendUnavailable, backendLoading, children }: { matchId: number; match: Match | null; scoreboard: MatchScoreboardResponse | null; backendEvents: BackendMatchEventResponse[] | null; backendSnapshotError: string; backendUnavailable: boolean; backendLoading: boolean; children: React.ReactNode }) {
  const [state, setState] = useState<TableTennisState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [localStateMissing, setLocalStateMissing] = useState(false);
  const [finalizationError, setFinalizationError] = useState('');
  const [finalizationRetrySafe, setFinalizationRetrySafe] = useState(false);
  const [finalizationInProgress, setFinalizationInProgress] = useState(false);
  const [backendReconciliationError, setBackendReconciliationError] = useState('');
  const stateRef = useRef<TableTennisState | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const finalizationInFlightRef = useRef(false);
  const completedReconcileMatchRef = useRef<number | null>(null);

  const persistState = useCallback(async (next: TableTennisState) => {
    await saveLiveState(next);
    stateRef.current = next;
    setState(next);
  }, []);

  const reconcileCurrent = useCallback(async (current: TableTennisState, loadedBackend?: BackendSnapshot): Promise<ReconciliationResult> => {
    try {
      const request = buildMatchFinalizationRequest(current);
      if (!localCompletedScoreIsConsistent(current)) throw new Error('The saved current score does not match its completed game history.');
      const backend = loadedBackend ?? await fetchFinalizationBackendState(current.matchId);
      if (backend.scoreboard.match.id !== current.matchId || backend.scoreboard.match.match_type !== current.matchType || backend.scoreboard.match.best_of !== current.bestOf) {
        throw new Error('Backend match identity or configuration differs from the saved match.');
      }
      const verification = verifyMatchFinalizationResponse(request, backend.scoreboard, backend.events);
      if (verification.matches) {
        await persistState({ ...current, finalizationStatus: 'FINALIZATION_CONFIRMED', backendCompleted: true });
        setFinalizationError('');
        setFinalizationRetrySafe(false);
        return 'CONFIRMED';
      }
      if (hasNoPersistedFinalResult(backend.scoreboard, backend.events) && match?.status === 'LIVE') {
        setFinalizationRetrySafe(true);
        setFinalizationError('Backend still reports LIVE with no saved final result. You can deliberately retry finalization.');
        return 'SAFE_TO_RETRY';
      }
      setFinalizationRetrySafe(false);
      setFinalizationError(`Finalization is unresolved. ${verification.reason || 'Backend data differs from the saved match.'} Local data remains saved.`);
      return 'UNRESOLVED';
    } catch (cause: unknown) {
      setFinalizationRetrySafe(false);
      setFinalizationError(`Finalization is unresolved because the backend could not be verified. ${errorMessage(cause) || 'Local data remains saved.'}`);
      return 'UNRESOLVED';
    }
  }, [match, persistState]);

  const reconcileFinalization = useCallback((): Promise<ReconciliationResult> => {
    const task = queueRef.current.then(async () => {
      const current = stateRef.current;
      if (!current || current.finalizationStatus === 'NOT_STARTED') return 'UNRESOLVED' as const;
      if (current.finalizationStatus === 'FINALIZATION_CONFIRMED') return 'CONFIRMED' as const;
      setFinalizationInProgress(true);
      const loadedBackend = scoreboard && backendEvents ? { scoreboard, events: backendEvents } : undefined;
      return reconcileCurrent(current, loadedBackend);
    });
    queueRef.current = task.then(() => undefined, () => undefined);
    return task.finally(() => { if (!finalizationInFlightRef.current) setFinalizationInProgress(false); });
  }, [backendEvents, reconcileCurrent, scoreboard]);

  useEffect(() => {
    let active = true;
    stateRef.current = null;
    setState(null);
    setLoading(true);
    setError('');
    setLocalStateMissing(false);
    (async () => {
      try {
        const parsed = await loadLiveState(matchId);
        if (!parsed) {
          if (active) { stateRef.current = null; setState(null); setLocalStateMissing(true); }
          return;
        }
        if (active) { stateRef.current = parsed; setState(parsed); setLocalStateMissing(false); setError(''); }
      } catch (cause: unknown) { if (active) setError(errorMessage(cause) || 'Unable to load live match state.'); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [matchId]);

  const effectiveBackendStatus: MatchStatus | null = scoreboard?.status === 'COMPLETED' || match?.status === 'COMPLETED'
    ? 'COMPLETED'
    : scoreboard?.status === 'SCHEDULED' || match?.status === 'SCHEDULED'
      ? 'SCHEDULED' : scoreboard?.status ?? match?.status ?? null;

  useEffect(() => {
    if (!state || !effectiveBackendStatus) return;
    if (effectiveBackendStatus === 'COMPLETED' && state.backendCompleted) return;
    if (effectiveBackendStatus === 'LIVE' && state.startConfirmation === 'LIVE_CONFIRMED') return;
    const task = queueRef.current.then(async () => {
      const current = stateRef.current;
      if (!current) return;
      const reconciled = effectiveBackendStatus === 'COMPLETED'
        ? markBackendCompleted(current)
        : effectiveBackendStatus === 'LIVE' ? confirmLiveStart(current) : current;
      if (reconciled === current) return;
      await saveLiveState(reconciled);
      stateRef.current = reconciled;
      setState(reconciled);
    });
    queueRef.current = task.catch((cause: unknown) => {
      setError(errorMessage(cause) || 'Unable to save the backend match status.');
    });
  }, [state, effectiveBackendStatus]);

  useEffect(() => {
    const completedScoreboard = scoreboard;
    const completedEvents = backendEvents;
    if (!state || completedScoreboard?.status !== 'COMPLETED' || state.finalizationStatus === 'FINALIZATION_PENDING' || state.finalizationStatus === 'FINALIZATION_CONFIRMED' || completedReconcileMatchRef.current === matchId) return;
    const task = queueRef.current.then(async () => {
      const current = stateRef.current;
      if (!current || current.matchId !== matchId || completedScoreboard?.status !== 'COMPLETED') return;
      const locked = markBackendCompleted(current);
      if (locked !== current) await persistState(locked);
      const eventsToCompare = completedEvents;
      if (!eventsToCompare) {
        setBackendReconciliationError(backendSnapshotError || 'The backend completed result is available, but its event history could not be loaded. Local data is preserved and scoring is locked.');
        return;
      }
      completedReconcileMatchRef.current = matchId;
      if (current.status !== 'COMPLETED') {
        setBackendReconciliationError('The backend has a completed result, while this device has an incomplete saved score. Local data and events are preserved; scoring is locked.');
        return;
      }
      const lastGame = current.completedGames[current.completedGames.length - 1];
      if (current.matchId !== completedScoreboard.match.id || current.matchType !== completedScoreboard.match.match_type || current.bestOf !== completedScoreboard.match.best_of ||
        !lastGame || current.points.SIDE_1 !== lastGame.side1_points || current.points.SIDE_2 !== lastGame.side2_points) {
        setBackendReconciliationError('The backend match configuration or final local score differs from the saved completed games. Local data and events are preserved; scoring is locked.');
        return;
      }
      try {
        const request = buildMatchFinalizationRequest(current);
        const verification = verifyMatchFinalizationResponse(request, completedScoreboard, eventsToCompare);
        if (verification.matches) {
          await persistState({ ...locked, finalizationStatus: 'FINALIZATION_CONFIRMED', backendCompleted: true });
          setBackendReconciliationError('');
        } else {
          setBackendReconciliationError(`Backend completed result differs from this device's saved result. ${verification.reason || 'Local data is preserved; scoring is locked.'}`);
        }
      } catch (cause: unknown) {
        setBackendReconciliationError(`Backend completed result could not be matched to the saved result. ${errorMessage(cause) || 'Local data is preserved; scoring is locked.'}`);
      }
    });
    queueRef.current = task.catch((cause: unknown) => {
      setBackendReconciliationError(`Unable to reconcile the backend completed match. ${errorMessage(cause) || 'Local data is preserved.'}`);
    });
  }, [backendEvents, backendSnapshotError, matchId, persistState, scoreboard, state]);

  useEffect(() => {
    if (state?.finalizationStatus === 'FINALIZATION_PENDING' && !backendLoading) void reconcileFinalization();
  }, [state?.finalizationStatus, backendLoading, reconcileFinalization]);

  const enqueue = useCallback((operation: (current: TableTennisState) => TableTennisState) => {
    const task = queueRef.current.then(async () => {
      const current = stateRef.current;
      if (!current) return;
      const next = operation(current);
      await saveLiveState(next);
      stateRef.current = next;
      setState(next);
    });
    queueRef.current = task.catch(() => undefined);
    return task;
  }, []);
  const finalize = useCallback(async () => {
    if (finalizationInFlightRef.current) return;
    finalizationInFlightRef.current = true;
    setFinalizationInProgress(true);
    setFinalizationError('');
    const task = queueRef.current.then(async () => {
      let current = stateRef.current;
      if (!current) throw new Error('Saved match state is unavailable.');
      if (current.finalizationStatus === 'FINALIZATION_CONFIRMED') return;
      if (current.status !== 'COMPLETED' || !current.matchWinner) throw new Error('Only a locally completed match can be finalized.');
      if (current.finalizationStatus === 'NOT_STARTED' && (current.backendCompleted || match?.status !== 'LIVE')) throw new Error('The backend must confirm this match is LIVE before finalization can be submitted.');
      const request = buildMatchFinalizationRequest(current);

      if (current.finalizationStatus === 'FINALIZATION_PENDING') {
        const reconciliation = await reconcileCurrent(current);
        if (reconciliation === 'CONFIRMED') return;
        if (reconciliation !== 'SAFE_TO_RETRY' || match?.status !== 'LIVE') return;
        current = stateRef.current ?? current;
      } else {
        current = { ...current, finalizationStatus: 'FINALIZATION_PENDING' };
        await persistState(current);
      }

      setFinalizationRetrySafe(false);
      setFinalizationError('Finalization was submitted. Verifying the backend result…');
      let submissionError = '';
      try {
        const response = await matchService.finalizeMatch(current.matchId, request);
        if (!response?.success || !response.data) submissionError = 'The backend response was incomplete.';
      } catch (cause: unknown) {
        submissionError = errorMessage(cause) || 'The finalization request result is unknown.';
      }

      const reconciliation = await reconcileCurrent(current);
      if (reconciliation === 'UNRESOLVED' && submissionError) {
        setFinalizationError(`Finalization outcome is unresolved. ${submissionError} Local match data and events remain saved; no automatic resubmission was made.`);
      }
    });
    queueRef.current = task.then(() => undefined, () => undefined);
    try {
      await task;
    } catch (cause: unknown) {
      setFinalizationError(errorMessage(cause) || 'Unable to finalize this match. Local match data and events remain saved.');
    } finally {
      finalizationInFlightRef.current = false;
      setFinalizationInProgress(false);
    }
  }, [effectiveBackendStatus, persistState, reconcileCurrent]);
  const canScore = Boolean(state && !backendLoading && state.status === 'LIVE' && !state.backendCompleted && state.startConfirmation === 'LIVE_CONFIRMED' &&
    (backendUnavailable || effectiveBackendStatus === 'LIVE') && effectiveBackendStatus !== 'COMPLETED');
  const undoBlockReason = state ? getUndoBlockReason(state) : null;
  const canUndo = Boolean(state && !backendLoading && !undoBlockReason && !state.backendCompleted && state.finalizationStatus === 'NOT_STARTED' && state.startConfirmation === 'LIVE_CONFIRMED' &&
    (backendUnavailable || effectiveBackendStatus === 'LIVE') && effectiveBackendStatus !== 'COMPLETED');
  const canFinalize = Boolean(state && state.status === 'COMPLETED' && state.matchWinner && !state.backendCompleted &&
    match?.status === 'LIVE' && !backendLoading &&
    (state.finalizationStatus === 'NOT_STARTED' || (state.finalizationStatus === 'FINALIZATION_PENDING' && finalizationRetrySafe)) && !finalizationInProgress);
  const point = useCallback((side: Side) => canScore ? enqueue((current) => awardPoint(current, side)) : Promise.resolve(), [enqueue, canScore]);
  const undo = useCallback(() => canUndo ? enqueue(undoPoint) : Promise.resolve(), [enqueue, canUndo]);
  const nextGame = useCallback(() => canScore ? enqueue(startNextGame) : Promise.resolve(), [enqueue, canScore]);
  const letPoint = useCallback(() => canScore ? enqueue(recordLet) : Promise.resolve(), [enqueue, canScore]);
  const warning = useCallback((slot: PlayerSlot, reason: string) => canScore ? enqueue((current) => recordWarning(current, slot, reason)) : Promise.resolve(), [enqueue, canScore]);
  const penalty = useCallback((slot: PlayerSlot, reason: string) => canScore ? enqueue((current) => recordPenalty(current, slot, reason)) : Promise.resolve(), [enqueue, canScore]);
  const correction = useCallback((value: Record<string, unknown>) => canScore ? enqueue((current) => recordOrderCorrection(current, value)) : Promise.resolve(), [enqueue, canScore]);
  const expedite = useCallback((reason: ExpediteReason) => canScore ? enqueue((current) => recordExpedite(current, reason)) : Promise.resolve(), [enqueue, canScore]);
  const value = useMemo(() => ({ state, loading, error, localStateMissing, point, undo, nextGame, letPoint, warning, penalty, correction, expedite, finalize, reconcileFinalization, finalizationError, finalizationRetrySafe, finalizationInProgress, canFinalize, canScore, canUndo, undoBlockReason, backendMatch: match ?? scoreboard?.match ?? null, backendScoreboard: scoreboard, backendEvents, backendSnapshotError, backendReconciliationError, backendStatus: effectiveBackendStatus, backendUnavailable, backendLoading }), [state, loading, error, localStateMissing, point, undo, nextGame, letPoint, warning, penalty, correction, expedite, finalize, reconcileFinalization, finalizationError, finalizationRetrySafe, finalizationInProgress, canFinalize, canScore, canUndo, undoBlockReason, match, scoreboard, backendEvents, backendSnapshotError, backendReconciliationError, effectiveBackendStatus, backendUnavailable, backendLoading]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useTableTennisMatch() {
  const value = useContext(Context);
  if (!value) throw new Error('useTableTennisMatch must be used inside TableTennisMatchProvider.');
  return { ...value, decidingGame: stateDeciding(value.state) };
}
function stateDeciding(state: TableTennisState | null) { return state ? isDecidingGame(state) : false; }
