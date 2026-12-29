import type { End, Match, PlayerSlot, ServingState, Side } from './match.type';

export interface TableTennisState {
  schemaVersion: 1;
  matchId: number;
  matchType: Match['match_type'];
  bestOf: Match['best_of'];
  players: [string, string, string?, string?];
  currentGame: number;
  points: { SIDE_1: number; SIDE_2: number };
  gamesWon: { SIDE_1: number; SIDE_2: number };
  currentServer: PlayerSlot;
  currentReceiver: PlayerSlot;
  servingState: ServingState;
  tableEnds: Record<Side, End>;
  endsChangedThisGame: boolean;
  decidingGameReceivingOrderChanged: boolean;
  status: 'LIVE' | 'COMPLETED';
  startConfirmation: 'PREPARED' | 'LIVE_CONFIRMED';
  backendCompleted: boolean;
  finalizationStatus: 'NOT_STARTED' | 'FINALIZATION_PENDING' | 'FINALIZATION_CONFIRMED';
  matchWinner: Side | null;
  awaitingNextGame: boolean;
  pointsSinceServiceChange: number;
  completedGames: Array<{ game_number: number; side1_points: number; side2_points: number; game_winner: Side }>;
  history: StateSnapshot[];
  historyEventIds: number[][];
  events: StoredMatchEvent[];
  nextEventId: number;
  matchStartedAt: string | null;
}

export type OrderCorrectionType = 'SERVICE_ORDER' | 'RECEIVING_ORDER' | 'ENDS';
export type ChangeOfEndTrigger = 'BETWEEN_GAMES' | 'DECIDING_GAME_SIDE_REACHED_5';
export type ExpediteReason = 'ELAPSED_10_MINUTES' | 'JOINT_REQUEST';

export type TableTennisEventPayload = {
  event_number: number;
  event_type: 'RALLY' | 'LET' | 'WARNING' | 'PENALTY' | 'CHANGE_OF_END' | 'ORDER_CORRECTION' | 'EXPEDITE_ACTIVATED';
  game_number?: number;
  point_awarded_side?: Side;
  server?: PlayerSlot;
  receiver?: PlayerSlot;
  participant_slot?: PlayerSlot;
  recorded_at: string;
  elapsed_seconds: number;
  details?: Record<string, unknown>;
};

export interface StoredMatchEvent { local_id: number; payload: TableTennisEventPayload; }
type StateSnapshot = Omit<TableTennisState, 'history' | 'historyEventIds' | 'events' | 'nextEventId' | 'matchStartedAt' | 'finalizationStatus'>;

const SIDE_SLOTS: Record<Side, PlayerSlot[]> = {
  SIDE_1: ['PLAYER1', 'PLAYER2'], SIDE_2: ['PLAYER3', 'PLAYER4'],
};
const winningGames = (bestOf: number) => Math.floor(bestOf / 2) + 1;
const isSlot = (value: unknown): value is PlayerSlot => ['PLAYER1', 'PLAYER2', 'PLAYER3', 'PLAYER4'].includes(String(value));
const isSide = (value: unknown): value is Side => value === 'SIDE_1' || value === 'SIDE_2';
const isEnd = (value: unknown): value is End => value === 'END_A' || value === 'END_B';
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isInteger = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value);
const validParticipant = (value: unknown, matchType: unknown): value is PlayerSlot => isSlot(value) && (matchType === 'DOUBLES' || value === 'PLAYER1' || value === 'PLAYER2');
export function sideForPlayerSlot(slot: PlayerSlot, matchType: Match['match_type']): Side {
  if (matchType === 'SINGLES') return slot === 'PLAYER1' ? 'SIDE_1' : 'SIDE_2';
  return slot === 'PLAYER1' || slot === 'PLAYER2' ? 'SIDE_1' : 'SIDE_2';
}
const sideForParticipant = (slot: unknown, matchType: unknown): Side | null => !isSlot(slot) || (matchType !== 'SINGLES' && matchType !== 'DOUBLES') ? null : sideForPlayerSlot(slot, matchType);
const isEnds = (value: unknown): boolean => isRecord(value) && isEnd(value.SIDE_1) && isEnd(value.SIDE_2);

function cloneServingState(state: ServingState): ServingState {
  return {
    ...state,
    initial_order: {
      ...state.initial_order,
      service_order: [...state.initial_order.service_order],
      receiving_order: [...state.initial_order.receiving_order],
    },
    current_game: {
      ...state.current_game,
      service_order: [...state.current_game.service_order],
      receiving_order: [...state.current_game.receiving_order],
      ends: { ...state.current_game.ends },
    },
  };
}

export function createTableTennisState(match: Match, servingState: ServingState): TableTennisState {
  if (!Number.isSafeInteger(match.id) || match.id <= 0) throw new Error('Match ID must be a positive number.');
  if (![3, 5, 7, 9].includes(match.best_of)) throw new Error('Unsupported best-of format.');
  if (servingState.match_type !== match.match_type) throw new Error('Serving state does not match the match type.');
  const current = servingState.current_game;
  return {
    schemaVersion: 1, matchId: match.id, matchType: match.match_type, bestOf: match.best_of,
    players: [match.player1_name, match.player2_name, match.player3_name ?? undefined, match.player4_name ?? undefined],
    currentGame: 1, points: { SIDE_1: 0, SIDE_2: 0 }, gamesWon: { SIDE_1: 0, SIDE_2: 0 },
    currentServer: current.current_server, currentReceiver: current.current_receiver,
    servingState: cloneServingState(servingState), tableEnds: { ...current.ends },
    endsChangedThisGame: false, decidingGameReceivingOrderChanged: false, status: 'LIVE', startConfirmation: 'PREPARED', backendCompleted: false, finalizationStatus: 'NOT_STARTED', matchWinner: null, awaitingNextGame: false,
    pointsSinceServiceChange: 0, completedGames: [], history: [], historyEventIds: [], events: [], nextEventId: 1, matchStartedAt: null,
  };
}

function snapshot(state: TableTennisState): StateSnapshot {
  const { history: _history, historyEventIds: _historyEventIds, events: _events, nextEventId: _nextEventId, matchStartedAt: _matchStartedAt, finalizationStatus: _finalizationStatus, ...rest } = state;
  return {
    ...rest,
    points: { ...state.points },
    gamesWon: { ...state.gamesWon },
    servingState: cloneServingState(state.servingState),
    tableEnds: { ...state.tableEnds },
    completedGames: state.completedGames.map((game) => ({ ...game })),
  };
}

function switchService(state: TableTennisState): void {
  const game = state.servingState.current_game;
  const index = game.service_order.indexOf(state.currentServer);
  const nextIndex = (index + 1 + game.service_order.length) % game.service_order.length;
  state.currentServer = game.service_order[nextIndex];
  state.currentReceiver = game.receiving_order[nextIndex];
  game.current_server = state.currentServer;
  game.current_receiver = state.currentReceiver;
  state.pointsSinceServiceChange = 0;
}

function timestampAfterLastEvent(state: TableTennisState): string {
  const now = Date.now();
  const last = state.events.length ? Date.parse(state.events[state.events.length - 1].payload.recorded_at) : 0;
  return new Date(Math.max(now, last)).toISOString();
}

function appendEvent(state: TableTennisState, event: Omit<TableTennisEventPayload, 'event_number' | 'recorded_at' | 'elapsed_seconds'> & { elapsed_seconds?: number }): number {
  const localId = state.nextEventId;
  const recordedAt = timestampAfterLastEvent(state);
  const elapsed = event.event_type === 'RALLY'
    ? Math.max(0, Math.floor((Date.parse(recordedAt) - (state.matchStartedAt ? Date.parse(state.matchStartedAt) : Date.parse(recordedAt))) / 1000))
    : 0;
  const payload: TableTennisEventPayload = {
    ...event,
    event_number: state.events.length + 1,
    recorded_at: recordedAt,
    elapsed_seconds: event.elapsed_seconds ?? elapsed,
  };
  state.events = [...state.events, { local_id: localId, payload }];
  state.nextEventId = localId + 1;
  return localId;
}

function beginAction(state: TableTennisState): TableTennisState {
  const next: TableTennisState = { ...snapshot(state), finalizationStatus: state.finalizationStatus, history: [...state.history], historyEventIds: [...state.historyEventIds], events: [...state.events], nextEventId: state.nextEventId, matchStartedAt: state.matchStartedAt };
  next.history.push(snapshot(state));
  next.historyEventIds.push([]);
  return next;
}

function trackPointEvent(state: TableTennisState, id: number): void {
  const lastIndex = state.historyEventIds.length - 1;
  state.historyEventIds[lastIndex] = [...state.historyEventIds[lastIndex], id];
}

export function awardPoint(state: TableTennisState, side: Side): TableTennisState {
  if (state.status !== 'LIVE' || state.startConfirmation !== 'LIVE_CONFIRMED' || state.awaitingNextGame || state.finalizationStatus !== 'NOT_STARTED') return state;
  if (state.matchWinner || state.backendCompleted) return state;
  if (hasEventFromLaterGame(state)) return state;
  const next = beginAction(state);
  return applyPoint(next, side);
}

function hasEventFromLaterGame(state: TableTennisState): boolean {
  return state.events.some((event) => event.payload.game_number !== undefined && event.payload.game_number > state.currentGame);
}

function applyPoint(next: TableTennisState, side: Side): TableTennisState {
  const rallyGame = next.currentGame;
  const rallyServer = next.currentServer;
  const rallyReceiver = next.currentReceiver;
  trackPointEvent(next, appendEvent(next, { event_type: 'RALLY', game_number: rallyGame, point_awarded_side: side, server: rallyServer, receiver: rallyReceiver }));
  const wasDeuce = next.points.SIDE_1 >= 10 && next.points.SIDE_2 >= 10;
  next.points[side] += 1;
  const { SIDE_1: a, SIDE_2: b } = next.points;
  const deuce = a >= 10 && b >= 10;
  next.pointsSinceServiceChange += 1;
  if (next.servingState.expedite_active || wasDeuce || deuce || next.pointsSinceServiceChange >= 2) switchService(next);

  const winner: Side | null = Math.max(a, b) >= 11 && Math.abs(a - b) >= 2 ? (a > b ? 'SIDE_1' : 'SIDE_2') : null;
  if (winner) {
    next.gamesWon[winner] += 1;
    next.completedGames.push({ game_number: next.currentGame, side1_points: a, side2_points: b, game_winner: winner });
    if (next.gamesWon[winner] >= winningGames(next.bestOf)) {
      next.status = 'COMPLETED';
      next.matchWinner = winner;
      return next;
    }
    const old = next.servingState.current_game;
    const firstServer = old.first_receiver;
    let serviceOrder: PlayerSlot[];
    let receivingOrder: PlayerSlot[];
    let firstReceiver: PlayerSlot;
    if (next.matchType === 'DOUBLES') {
      firstReceiver = old.first_server;
      const partner: Record<PlayerSlot, PlayerSlot> = {
        PLAYER1: 'PLAYER2', PLAYER2: 'PLAYER1', PLAYER3: 'PLAYER4', PLAYER4: 'PLAYER3',
      };
      serviceOrder = [firstServer, firstReceiver, partner[firstServer], partner[firstReceiver]];
      receivingOrder = [firstReceiver, partner[firstServer], partner[firstReceiver], firstServer];
    } else {
      const shift = old.service_order.indexOf(firstServer);
      serviceOrder = old.service_order.slice(shift).concat(old.service_order.slice(0, shift));
      receivingOrder = old.receiving_order.slice(shift).concat(old.receiving_order.slice(0, shift));
      firstReceiver = receivingOrder[0];
    }
    const gameNumber = next.currentGame + 1;
    const endsChanged = false;
    const currentGame = { ...old, game_number: gameNumber, first_server: firstServer, first_receiver: firstReceiver,
      service_order: serviceOrder, receiving_order: receivingOrder, current_server: firstServer, current_receiver: firstReceiver,
      ends: { SIDE_1: old.ends.SIDE_2, SIDE_2: old.ends.SIDE_1 }, ends_changed_this_game: false,
      deciding_game_receiving_order_changed: false };
    next.servingState.current_game = currentGame;
    next.currentGame = gameNumber;
    next.currentServer = firstServer; next.currentReceiver = firstReceiver;
    next.tableEnds = { ...currentGame.ends }; next.endsChangedThisGame = endsChanged;
    next.decidingGameReceivingOrderChanged = false;
    next.points = { SIDE_1: 0, SIDE_2: 0 }; next.pointsSinceServiceChange = 0;
    next.awaitingNextGame = true;
    trackPointEvent(next, appendEvent(next, { event_type: 'CHANGE_OF_END', game_number: gameNumber, details: { trigger: 'BETWEEN_GAMES' } }));
  }

  if (next.currentGame === next.bestOf && !next.endsChangedThisGame && Math.max(next.points.SIDE_1, next.points.SIDE_2) >= 5) {
    next.tableEnds = { SIDE_1: next.tableEnds.SIDE_2, SIDE_2: next.tableEnds.SIDE_1 };
    next.endsChangedThisGame = true;
    next.servingState.current_game.ends = { ...next.tableEnds };
    next.servingState.current_game.ends_changed_this_game = true;
    trackPointEvent(next, appendEvent(next, { event_type: 'CHANGE_OF_END', game_number: next.currentGame, details: { trigger: 'DECIDING_GAME_SIDE_REACHED_5' } }));
    if (next.matchType === 'DOUBLES') {
      next.servingState.current_game.receiving_order = next.servingState.current_game.receiving_order.slice(2).concat(next.servingState.current_game.receiving_order.slice(0, 2));
      next.servingState.current_game.first_receiver = next.servingState.current_game.receiving_order[0];
      const serverIndex = next.servingState.current_game.service_order.indexOf(next.currentServer);
      next.currentReceiver = next.servingState.current_game.receiving_order[serverIndex];
      next.servingState.current_game.current_receiver = next.currentReceiver;
      next.decidingGameReceivingOrderChanged = true;
      next.servingState.current_game.deciding_game_receiving_order_changed = true;
    }
  }
  return next;
}

export function startNextGame(state: TableTennisState): TableTennisState {
  if (state.status !== 'LIVE' || !state.awaitingNextGame || state.finalizationStatus !== 'NOT_STARTED') return state;
  const next: TableTennisState = { ...snapshot(state), finalizationStatus: state.finalizationStatus, history: [...state.history], historyEventIds: [...state.historyEventIds], events: [...state.events], nextEventId: state.nextEventId, matchStartedAt: state.matchStartedAt };
  next.awaitingNextGame = false;
  next.servingState.current_game.ends_changed_this_game = false;
  return next;
}

export function confirmLiveStart(state: TableTennisState): TableTennisState {
  if (state.startConfirmation === 'LIVE_CONFIRMED') return state;
  return {
    ...state,
    startConfirmation: 'LIVE_CONFIRMED',
    matchStartedAt: state.matchStartedAt ?? new Date().toISOString(),
    history: state.history.map((item) => ({ ...item, startConfirmation: 'LIVE_CONFIRMED' })),
  };
}

export function markBackendCompleted(state: TableTennisState): TableTennisState {
  return state.backendCompleted ? state : {
    ...state,
    backendCompleted: true,
    history: state.history.map((item) => ({ ...item, backendCompleted: true })),
  };
}

export function undoPoint(state: TableTennisState): TableTennisState {
  if (!state.history.length || getUndoBlockReason(state) || state.finalizationStatus !== 'NOT_STARTED') return state;
  const previous = state.history[state.history.length - 1];
  const removed = new Set(state.historyEventIds[state.historyEventIds.length - 1] ?? []);
  const events = state.events.filter((event) => !removed.has(event.local_id)).map((event, index) => ({ ...event, payload: { ...event.payload, event_number: index + 1 } }));
  return { ...previous, finalizationStatus: state.finalizationStatus, history: state.history.slice(0, -1), historyEventIds: state.historyEventIds.slice(0, -1), events, nextEventId: state.nextEventId, matchStartedAt: state.matchStartedAt };
}

export function getUndoBlockReason(state: TableTennisState): string | null {
  if (!state.history.length) return null;
  const previous = state.history[state.history.length - 1];
  const removed = new Set(state.historyEventIds[state.historyEventIds.length - 1] ?? []);
  const conflictingEvent = state.events.find((event) => !removed.has(event.local_id) && event.payload.game_number !== undefined && event.payload.game_number > previous.currentGame);
  return conflictingEvent
    ? `Undo is blocked because a retained Game ${conflictingEvent.payload.game_number} ${conflictingEvent.payload.event_type.toLowerCase()} event would be followed by an earlier-game score. Keep this point to preserve event order.`
    : null;
}

export function recordLet(state: TableTennisState): TableTennisState {
  if (state.status !== 'LIVE' || state.startConfirmation !== 'LIVE_CONFIRMED' || state.backendCompleted || state.awaitingNextGame || state.finalizationStatus !== 'NOT_STARTED' || hasEventFromLaterGame(state)) return state;
  const next = { ...state, events: [...state.events] };
  appendEvent(next, { event_type: 'LET', game_number: next.currentGame });
  return next;
}

export function recordWarning(state: TableTennisState, participant: PlayerSlot, reason: string): TableTennisState {
  if (!canRecordAdminEvent(state) || !isParticipant(state, participant) || !reason.trim()) return state;
  const next = { ...state, events: [...state.events] };
  appendEvent(next, { event_type: 'WARNING', game_number: next.currentGame, participant_slot: participant, details: { reason: reason.trim() } });
  return next;
}

export function recordPenalty(state: TableTennisState, participant: PlayerSlot, reason: string): TableTennisState {
  if (!canRecordAdminEvent(state) || !isParticipant(state, participant) || !reason.trim()) return state;
  const awarded: Side = sideForPlayerSlot(participant, state.matchType) === 'SIDE_1' ? 'SIDE_2' : 'SIDE_1';
  const next = beginAction(state);
  trackPointEvent(next, appendEvent(next, { event_type: 'PENALTY', game_number: next.currentGame, participant_slot: participant, point_awarded_side: awarded, details: { reason: reason.trim() } }));
  return applyPoint(next, awarded);
}

function canRecordAdminEvent(state: TableTennisState): boolean {
  return state.status === 'LIVE' && state.startConfirmation === 'LIVE_CONFIRMED' && !state.backendCompleted && state.finalizationStatus === 'NOT_STARTED' && !state.awaitingNextGame && !state.matchWinner && !hasEventFromLaterGame(state);
}
function isParticipant(state: TableTennisState, slot: PlayerSlot): boolean { return state.matchType === 'DOUBLES' || slot === 'PLAYER1' || slot === 'PLAYER2'; }

export function recordOrderCorrection(state: TableTennisState, correction: Record<string, unknown>): TableTennisState {
  if (!canRecordAdminEvent(state)) return state;
  const correctionType = correction.correction_type;
  const validOrder = (key: string) => validParticipant(correction[key], state.matchType);
  const validCorrection = correctionType === 'ENDS'
    ? isEnds(correction.expected_ends) && isEnds(correction.actual_ends)
    : (correctionType === 'SERVICE_ORDER' || correctionType === 'RECEIVING_ORDER') &&
      validOrder('expected_server') && validOrder('actual_server') && validOrder('expected_receiver') && validOrder('actual_receiver') &&
      // A player cannot receive from a teammate in singles or doubles.
      sideForParticipant(correction.expected_server, state.matchType) !== sideForParticipant(correction.expected_receiver, state.matchType) &&
      sideForParticipant(correction.actual_server, state.matchType) !== sideForParticipant(correction.actual_receiver, state.matchType);
  if (!validCorrection) return state;
  const next = { ...state, events: [...state.events], servingState: cloneServingState(state.servingState), tableEnds: { ...state.tableEnds } };
  appendEvent(next, { event_type: 'ORDER_CORRECTION', game_number: next.currentGame, details: { correction } });
  const kind = correction.correction_type;
  if ((kind === 'SERVICE_ORDER' || kind === 'RECEIVING_ORDER') && isSlot(correction.actual_server) && isSlot(correction.actual_receiver)) {
    next.currentServer = correction.actual_server; next.currentReceiver = correction.actual_receiver;
    next.servingState.current_game.current_server = next.currentServer; next.servingState.current_game.current_receiver = next.currentReceiver;
  } else if (kind === 'ENDS' && isRecord(correction.actual_ends) && isEnd(correction.actual_ends.SIDE_1) && isEnd(correction.actual_ends.SIDE_2)) {
    next.tableEnds = { SIDE_1: correction.actual_ends.SIDE_1, SIDE_2: correction.actual_ends.SIDE_2 };
    next.servingState.current_game.ends = { ...next.tableEnds };
  }
  next.history = next.history.map((item) => item.currentGame === next.currentGame ? {
    ...item,
    currentServer: next.currentServer,
    currentReceiver: next.currentReceiver,
    tableEnds: { ...next.tableEnds },
    servingState: { ...item.servingState, current_game: { ...next.servingState.current_game, service_order: [...next.servingState.current_game.service_order], receiving_order: [...next.servingState.current_game.receiving_order], ends: { ...next.servingState.current_game.ends } } },
  } : item);
  return next;
}

export function recordExpedite(state: TableTennisState, reason: ExpediteReason): TableTennisState {
  if (!canRecordAdminEvent(state) || state.servingState.expedite_active) return state;
  const next = { ...state, events: [...state.events], servingState: cloneServingState(state.servingState) };
  next.servingState.expedite_active = true;
  next.history = next.history.map((item) => ({ ...item, servingState: { ...item.servingState, expedite_active: true } }));
  appendEvent(next, { event_type: 'EXPEDITE_ACTIVATED', game_number: next.currentGame, details: { activation_reason: reason } });
  return next;
}

export function isDecidingGame(state: Pick<TableTennisState, 'bestOf' | 'currentGame'>): boolean {
  return state.currentGame === state.bestOf;
}

export function validateSavedState(value: unknown, matchId: number): value is TableTennisState {
  const validPointPair = (pair: unknown) => isRecord(pair) && isInteger(pair.SIDE_1) && pair.SIDE_1 >= 0 && isInteger(pair.SIDE_2) && pair.SIDE_2 >= 0;
  const ordersValid = (order: unknown, count: number) => Array.isArray(order) && order.length === count && order.every(isSlot) && new Set(order).size === count;
  const completedGamesValid = (items: unknown, bestOf: unknown, currentGame: unknown, status: unknown, matchWinner: unknown, gamesWon: unknown): boolean => {
    if (!Array.isArray(items) || !isInteger(bestOf) || !isInteger(currentGame) || !isRecord(gamesWon) || !validPointPair(gamesWon)) return false;
    if (items.length > bestOf || items.length !== (status === 'COMPLETED' ? currentGame : currentGame - 1)) return false;
    let side1Wins = 0;
    let side2Wins = 0;
    const winsNeeded = winningGames(bestOf);
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!isRecord(item) || item.game_number !== index + 1 || !isInteger(item.side1_points) || item.side1_points < 0 ||
        !isInteger(item.side2_points) || item.side2_points < 0 || !isSide(item.game_winner)) return false;
      if (item.side1_points === item.side2_points || Math.max(item.side1_points, item.side2_points) < 11 || Math.abs(item.side1_points - item.side2_points) < 2) return false;
      const winner: Side = item.side1_points > item.side2_points ? 'SIDE_1' : 'SIDE_2';
      if (item.game_winner !== winner) return false;
      if (winner === 'SIDE_1') side1Wins += 1;
      else side2Wins += 1;
      if (Math.max(side1Wins, side2Wins) >= winsNeeded && index < items.length - 1) return false;
    }
    if (gamesWon.SIDE_1 !== side1Wins || gamesWon.SIDE_2 !== side2Wins) return false;
    if (status === 'COMPLETED') {
      return isSide(matchWinner) && (matchWinner === 'SIDE_1' ? side1Wins >= winsNeeded && side2Wins < winsNeeded : side2Wins >= winsNeeded && side1Wins < winsNeeded);
    }
    return status === 'LIVE' && matchWinner === null && side1Wins < winsNeeded && side2Wins < winsNeeded;
  };
  const eventValid = (item: unknown, index: number, currentGame: unknown): boolean => {
    if (!isRecord(item) || !isInteger(item.local_id) || item.local_id < 1 || !isRecord(item.payload)) return false;
    const payload = item.payload;
    if (payload.event_number !== index + 1 || !isInteger(payload.event_number) || typeof payload.recorded_at !== 'string' || Number.isNaN(Date.parse(payload.recorded_at)) || !/(Z|[+-]\d\d:\d\d)$/.test(payload.recorded_at) || !isInteger(payload.elapsed_seconds) || payload.elapsed_seconds < 0) return false;
    if (!['RALLY', 'LET', 'WARNING', 'PENALTY', 'CHANGE_OF_END', 'ORDER_CORRECTION', 'EXPEDITE_ACTIVATED'].includes(String(payload.event_type))) return false;
    if (payload.game_number !== undefined && (!isInteger(payload.game_number) || payload.game_number < 1 || typeof bestOf !== 'number' || payload.game_number > bestOf || !isInteger(currentGame) || payload.game_number > currentGame)) return false;
    if (payload.point_awarded_side !== undefined && !isSide(payload.point_awarded_side)) return false;
    if (payload.server !== undefined && !isSlot(payload.server)) return false;
    if (payload.receiver !== undefined && !isSlot(payload.receiver)) return false;
    if (payload.participant_slot !== undefined && !isSlot(payload.participant_slot)) return false;
    if (payload.event_type === 'RALLY') return isInteger(payload.game_number) && isSide(payload.point_awarded_side) && validParticipant(payload.server, matchType) && validParticipant(payload.receiver, matchType) &&
      sideForParticipant(payload.server, matchType) !== sideForParticipant(payload.receiver, matchType);
    if (payload.event_type === 'LET') return isInteger(payload.game_number) && payload.point_awarded_side === undefined;
    if (payload.event_type === 'WARNING') return validParticipant(payload.participant_slot, matchType) && isRecord(payload.details) && typeof payload.details.reason === 'string' && Boolean(payload.details.reason.trim());
    if (payload.event_type === 'PENALTY') return validParticipant(payload.participant_slot, matchType) && isSide(payload.point_awarded_side) && payload.point_awarded_side !== sideForParticipant(payload.participant_slot, matchType) && isRecord(payload.details) && typeof payload.details.reason === 'string' && Boolean(payload.details.reason.trim());
    if (payload.event_type === 'CHANGE_OF_END') return isInteger(payload.game_number) && isRecord(payload.details) && (payload.details.trigger === 'BETWEEN_GAMES' || payload.details.trigger === 'DECIDING_GAME_SIDE_REACHED_5');
    if (payload.event_type === 'EXPEDITE_ACTIVATED') return isInteger(payload.game_number) && isRecord(payload.details) && (payload.details.activation_reason === 'ELAPSED_10_MINUTES' || payload.details.activation_reason === 'JOINT_REQUEST');
    if (!isInteger(payload.game_number) || !isRecord(payload.details) || !isRecord(payload.details.correction)) return false;
    const correction = payload.details.correction;
    if (correction.correction_type === 'SERVICE_ORDER' || correction.correction_type === 'RECEIVING_ORDER') {
      return validParticipant(correction.expected_server, matchType) && validParticipant(correction.actual_server, matchType) &&
        validParticipant(correction.expected_receiver, matchType) && validParticipant(correction.actual_receiver, matchType);
    }
    if (correction.correction_type === 'ENDS') return isEnds(correction.expected_ends) && isEnds(correction.actual_ends);
    return false;
  };
  const validSnapshot = (item: unknown, expectedMatchType: unknown, expectedBestOf: unknown) => {
    if (!isRecord(item) || !isRecord(item.servingState) || !isRecord(item.servingState.current_game)) return false;
    const game = item.servingState.current_game;
    const count = item.matchType === 'SINGLES' ? 2 : 4;
    return item.schemaVersion === 1 && item.matchId === matchId && item.matchType === expectedMatchType && item.bestOf === expectedBestOf &&
      isInteger(item.currentGame) && item.currentGame > 0 && item.currentGame <= Number(item.bestOf) &&
      validPointPair(item.points) && validPointPair(item.gamesWon) && isSlot(item.currentServer) && isSlot(item.currentReceiver) &&
      item.servingState.match_type === item.matchType && game.game_number === item.currentGame &&
      item.currentServer === game.current_server && item.currentReceiver === game.current_receiver &&
      ordersValid(game.service_order, count) && ordersValid(game.receiving_order, count) &&
      isInteger(item.pointsSinceServiceChange) && item.pointsSinceServiceChange >= 0 && item.pointsSinceServiceChange <= 2 &&
      typeof item.awaitingNextGame === 'boolean' && Array.isArray(item.completedGames) && (item.status === 'LIVE' || item.status === 'COMPLETED') &&
      completedGamesValid(item.completedGames, item.bestOf, item.currentGame, item.status, item.matchWinner, item.gamesWon) &&
      (item.startConfirmation === undefined || item.startConfirmation === 'PREPARED' || item.startConfirmation === 'LIVE_CONFIRMED') &&
      (item.backendCompleted === undefined || typeof item.backendCompleted === 'boolean') &&
      (item.matchWinner === null || isSide(item.matchWinner));
  };
  if (!isRecord(value)) return false;
  const servingState = value.servingState;
  const tableEnds = value.tableEnds;
  const players = value.players;
  const history = value.history;
  const completedGames = value.completedGames;
  const events = value.events;
  const historyEventIds = value.historyEventIds;
  const historyEventIdsValid = historyEventIds === undefined || (
    Array.isArray(historyEventIds) &&
    Array.isArray(history) && historyEventIds.length === history.length &&
    historyEventIds.every((ids: unknown) => Array.isArray(ids) && ids.every((id: unknown) => isInteger(id) && id > 0))
  );
  const historyEventReferencesValid = Array.isArray(events) && Array.isArray(historyEventIds)
    ? historyEventIds.every((ids: unknown) => Array.isArray(ids) && ids.every((id: unknown) =>
      events.some((event) => isRecord(event) && event.local_id === id)))
    : true;
  const eventGamesNondecreasing = (items: unknown[]): boolean => {
    let previousGame = 0;
    for (const item of items) {
      if (!isRecord(item) || !isRecord(item.payload)) return false;
      const eventGame = item.payload.game_number;
      if (eventGame === undefined) continue;
      if (!isInteger(eventGame) || eventGame < previousGame) return false;
      previousGame = eventGame;
    }
    return true;
  };
  if (!isRecord(servingState) || !isRecord(servingState.current_game) || !isRecord(tableEnds)) return false;
  const game = servingState.current_game;
  const matchType = value.matchType;
  const bestOf = value.bestOf;
  const stateStatus = value.status;
  const playerCount = matchType === 'SINGLES' ? 2 : 4;
  return value.schemaVersion === 1 && value.matchId === matchId && isInteger(value.matchId) && Number.isSafeInteger(value.matchId) &&
    (matchType === 'SINGLES' || matchType === 'DOUBLES') && (bestOf === 3 || bestOf === 5 || bestOf === 7 || bestOf === 9) &&
    isInteger(value.currentGame) && value.currentGame > 0 && value.currentGame <= bestOf &&
    validPointPair(value.points) && validPointPair(value.gamesWon) && Array.isArray(players) && players.length === 4 &&
    typeof players[0] === 'string' && typeof players[1] === 'string' &&
    servingState.version === 1 && servingState.match_type === matchType && game.game_number === value.currentGame &&
    isSlot(value.currentServer) && isSlot(value.currentReceiver) && value.currentServer === game.current_server && value.currentReceiver === game.current_receiver &&
    isRecord(game.ends) && isEnd(game.ends.SIDE_1) && isEnd(game.ends.SIDE_2) &&
    (tableEnds.SIDE_1 === 'END_A' || tableEnds.SIDE_1 === 'END_B') && (tableEnds.SIDE_2 === 'END_A' || tableEnds.SIDE_2 === 'END_B') &&
    ordersValid(game.service_order, playerCount) && ordersValid(game.receiving_order, playerCount) &&
    isInteger(value.pointsSinceServiceChange) && value.pointsSinceServiceChange >= 0 && value.pointsSinceServiceChange <= 2 &&
    typeof value.awaitingNextGame === 'boolean' && Array.isArray(history) && history.every((item) => validSnapshot(item, matchType, bestOf)) &&
    (events === undefined || (Array.isArray(events) && events.every((item, index) => eventValid(item, index, value.currentGame)) && eventGamesNondecreasing(events))) &&
    historyEventIdsValid &&
    (value.nextEventId === undefined || (isInteger(value.nextEventId) && value.nextEventId > 0)) &&
    (value.matchStartedAt === undefined || value.matchStartedAt === null || (typeof value.matchStartedAt === 'string' && !Number.isNaN(Date.parse(value.matchStartedAt)) && /(?:Z|[+-]\d\d:\d\d)$/.test(value.matchStartedAt))) &&
    (Array.isArray(events) ? events.every((event) => isRecord(event) && isInteger(event.local_id) && event.local_id < Number(value.nextEventId ?? Number.MAX_SAFE_INTEGER)) : true) &&
    (Array.isArray(events) ? events.every((event, index) => index === 0 || (isRecord(event) && isRecord(event.payload) && isRecord(events[index - 1]) && isRecord(events[index - 1].payload) && Date.parse(String(event.payload.recorded_at)) >= Date.parse(String(events[index - 1].payload.recorded_at)))) : true) &&
    (Array.isArray(events) ? events.every((event, index) => index === 0 || (isRecord(event) && isRecord(events[index - 1]) && isInteger(event.local_id) && isInteger(events[index - 1].local_id) && event.local_id > events[index - 1].local_id)) : true) &&
    historyEventReferencesValid &&
    completedGamesValid(completedGames, bestOf, value.currentGame, stateStatus, value.matchWinner, value.gamesWon) &&
    (stateStatus === 'LIVE' || stateStatus === 'COMPLETED') &&
    (value.startConfirmation === undefined || value.startConfirmation === 'PREPARED' || value.startConfirmation === 'LIVE_CONFIRMED') &&
    (value.backendCompleted === undefined || typeof value.backendCompleted === 'boolean') &&
    (value.finalizationStatus === undefined || value.finalizationStatus === 'NOT_STARTED' ||
      (value.finalizationStatus === 'FINALIZATION_PENDING' && stateStatus === 'COMPLETED' && isSide(value.matchWinner)) ||
      (value.finalizationStatus === 'FINALIZATION_CONFIRMED' && stateStatus === 'COMPLETED' && isSide(value.matchWinner) && value.backendCompleted === true)) &&
    (value.matchWinner === null || isSide(value.matchWinner)) &&
    (stateStatus !== 'COMPLETED' || value.matchWinner !== null);
}

export function playerNamesForSide(state: TableTennisState, side: Side): string[] {
  if (state.matchType === 'SINGLES') {
    const slot: PlayerSlot = side === 'SIDE_1' ? 'PLAYER1' : 'PLAYER2';
    const name = state.players[Number(slot.slice(-1)) - 1];
    return name ? [name] : [];
  }
  return SIDE_SLOTS[side].map((slot) => state.players[Number(slot.slice(-1)) - 1]).filter((name): name is string => Boolean(name));
}
