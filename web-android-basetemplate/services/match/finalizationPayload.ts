import type {
  ChangeOfEndTrigger,
  ExpediteActivationReason,
  FinalMatchEvent,
  MatchFinalizationRequest,
  MatchScoreboardResponse,
  BackendMatchEventResponse,
  MatchType,
  OrderCorrectionDetails,
  PlayerSlot,
  ServingState,
} from './match.type';
import {
  sideForPlayerSlot,
  validateSavedState,
} from './tableTennisScoring';
import type {
  TableTennisEventPayload,
  TableTennisState,
} from './tableTennisScoring';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value);
const isSlot = (value: unknown): value is PlayerSlot =>
  value === 'PLAYER1' || value === 'PLAYER2' || value === 'PLAYER3' || value === 'PLAYER4';
const isSide = (value: unknown): value is 'SIDE_1' | 'SIDE_2' =>
  value === 'SIDE_1' || value === 'SIDE_2';
const isEnd = (value: unknown): value is 'END_A' | 'END_B' =>
  value === 'END_A' || value === 'END_B';
const validParticipant = (value: unknown, matchType: MatchType): value is PlayerSlot =>
  isSlot(value) && (matchType === 'DOUBLES' || value === 'PLAYER1' || value === 'PLAYER2');

function isServingOrderValid(order: unknown, matchType: MatchType): boolean {
  if (!isRecord(order) || !validParticipant(order.first_server, matchType) || !validParticipant(order.first_receiver, matchType)) return false;
  const serviceOrder = order.service_order;
  const receivingOrder = order.receiving_order;
  const playerCount = matchType === 'DOUBLES' ? 4 : 2;
  if (!Array.isArray(serviceOrder) || !Array.isArray(receivingOrder) || serviceOrder.length !== playerCount || receivingOrder.length !== playerCount) return false;
  if (!serviceOrder.every((slot) => validParticipant(slot, matchType)) || !receivingOrder.every((slot) => validParticipant(slot, matchType))) return false;
  if (new Set(serviceOrder).size !== playerCount || new Set(receivingOrder).size !== playerCount) return false;
  if (serviceOrder[0] !== order.first_server || receivingOrder[0] !== order.first_receiver) return false;
  return serviceOrder.every((server, index) => sideForPlayerSlot(server, matchType) !== sideForPlayerSlot(receivingOrder[index], matchType));
}

function isServingStateValid(value: ServingState, matchType: MatchType, currentGame: number): boolean {
  if (!isRecord(value) || value.version !== 1 || value.match_type !== matchType || typeof value.expedite_active !== 'boolean') return false;
  if (!isServingOrderValid(value.initial_order, matchType) || !isRecord(value.current_game)) return false;
  const game = value.current_game;
  if (!isInteger(game.game_number) || game.game_number !== currentGame || !isServingOrderValid(game, matchType)) return false;
  if (!validParticipant(game.current_server, matchType) || !validParticipant(game.current_receiver, matchType) ||
    sideForPlayerSlot(game.current_server, matchType) === sideForPlayerSlot(game.current_receiver, matchType)) return false;
  if (!isRecord(game.ends) || Object.keys(game.ends).length !== 2 || !isEnd(game.ends.SIDE_1) || !isEnd(game.ends.SIDE_2) || game.ends.SIDE_1 === game.ends.SIDE_2) return false;
  if (typeof game.ends_changed_this_game !== 'boolean' || typeof game.deciding_game_receiving_order_changed !== 'boolean') return false;
  return currentGame !== 1 || (game.first_server === value.initial_order.first_server && game.first_receiver === value.initial_order.first_receiver);
}

function hasReasonDetails(value: unknown): value is { reason: string } & Record<string, unknown> {
  return isRecord(value) && typeof value.reason === 'string' && Boolean(value.reason.trim());
}

function isChangeOfEndDetails(value: unknown): value is { trigger: ChangeOfEndTrigger } & Record<string, unknown> {
  return isRecord(value) && (value.trigger === 'BETWEEN_GAMES' || value.trigger === 'DECIDING_GAME_SIDE_REACHED_5');
}

function isExpediteDetails(value: unknown): value is { activation_reason: ExpediteActivationReason } & Record<string, unknown> {
  return isRecord(value) && (value.activation_reason === 'ELAPSED_10_MINUTES' || value.activation_reason === 'JOINT_REQUEST');
}

function isOrderCorrection(value: unknown): value is { correction: OrderCorrectionDetails } & Record<string, unknown> {
  if (!isRecord(value) || !isRecord(value.correction)) return false;
  const correction = value.correction;
  if (correction.correction_type === 'ENDS') {
    const expected = correction.expected_ends;
    const actual = correction.actual_ends;
    return isRecord(expected) && isEnd(expected.SIDE_1) && isEnd(expected.SIDE_2) && expected.SIDE_1 !== expected.SIDE_2 &&
      isRecord(actual) && isEnd(actual.SIDE_1) && isEnd(actual.SIDE_2) && actual.SIDE_1 !== actual.SIDE_2;
  }
  return (correction.correction_type === 'SERVICE_ORDER' || correction.correction_type === 'RECEIVING_ORDER') &&
    isSlot(correction.expected_server) && isSlot(correction.actual_server) &&
    isSlot(correction.expected_receiver) && isSlot(correction.actual_receiver);
}

function mapEvent(payload: TableTennisEventPayload): FinalMatchEvent {
  switch (payload.event_type) {
    case 'RALLY':
      if (!isInteger(payload.game_number) || !isSide(payload.point_awarded_side) || !isSlot(payload.server) || !isSlot(payload.receiver) || !isInteger(payload.elapsed_seconds)) {
        throw new Error('A RALLY event is missing a required backend field.');
      }
      return { ...payload, event_type: 'RALLY', game_number: payload.game_number, point_awarded_side: payload.point_awarded_side, server: payload.server, receiver: payload.receiver, elapsed_seconds: payload.elapsed_seconds };
    case 'LET':
      if (!isInteger(payload.game_number) || payload.point_awarded_side !== undefined) throw new Error('A LET event has invalid backend fields.');
      return {
        event_number: payload.event_number,
        event_type: 'LET',
        game_number: payload.game_number,
        recorded_at: payload.recorded_at,
        elapsed_seconds: payload.elapsed_seconds,
        ...(payload.details ? { details: payload.details } : {}),
      };
    case 'WARNING':
      if (!isSlot(payload.participant_slot) || !hasReasonDetails(payload.details)) throw new Error('A WARNING event is missing its participant or reason.');
      return { ...payload, event_type: 'WARNING', participant_slot: payload.participant_slot, details: payload.details };
    case 'PENALTY':
      if (!isSlot(payload.participant_slot) || !isSide(payload.point_awarded_side) || !hasReasonDetails(payload.details)) throw new Error('A PENALTY event is missing its participant, awarded side, or reason.');
      return { ...payload, event_type: 'PENALTY', participant_slot: payload.participant_slot, point_awarded_side: payload.point_awarded_side, details: payload.details };
    case 'CHANGE_OF_END':
      if (!isInteger(payload.game_number) || !isChangeOfEndDetails(payload.details)) throw new Error('A CHANGE_OF_END event has an invalid trigger or game number.');
      return { ...payload, event_type: 'CHANGE_OF_END', game_number: payload.game_number, details: payload.details };
    case 'ORDER_CORRECTION':
      if (!isInteger(payload.game_number) || !isOrderCorrection(payload.details)) throw new Error('An ORDER_CORRECTION event has invalid correction details or game number.');
      return { ...payload, event_type: 'ORDER_CORRECTION', game_number: payload.game_number, details: payload.details };
    case 'EXPEDITE_ACTIVATED':
      if (!isInteger(payload.game_number) || !isExpediteDetails(payload.details)) throw new Error('An EXPEDITE_ACTIVATED event has an invalid reason or game number.');
      return { ...payload, event_type: 'EXPEDITE_ACTIVATED', game_number: payload.game_number, details: payload.details };
    default:
      throw new Error('The saved event has an unsupported backend event type.');
  }
}

export function buildMatchFinalizationRequest(state: TableTennisState): MatchFinalizationRequest {
  if (state.status !== 'COMPLETED') throw new Error('Cannot build a finalization request for a match that is not completed.');
  if (!state.matchWinner) throw new Error('Cannot build a finalization request without a match winner.');
  if (!Array.isArray(state.events) || state.events.length === 0) throw new Error('Cannot finalize a match without at least one event.');
  if (!validateSavedState(state, state.matchId)) throw new Error('Saved match state failed completed-game, score, or event validation. No finalization request was built.');
  if (!isServingStateValid(state.servingState, state.matchType, state.currentGame)) throw new Error('Saved serving state does not satisfy the backend contract. No finalization request was built.');

  return {
    final_state: {
      side1_games_won: state.gamesWon.SIDE_1,
      side2_games_won: state.gamesWon.SIDE_2,
      completed_games: state.completedGames.map((game) => ({ ...game })),
      match_winner: state.matchWinner,
      serving_state: state.servingState,
    },
    events: state.events.map(({ payload }) => mapEvent(payload)),
  };
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]));
}

function sameJsonValue(left: unknown, right: unknown): boolean {
  return JSON.stringify(canonicalize(left ?? null)) === JSON.stringify(canonicalize(right ?? null));
}

function sameBackendTimestamp(expected: string, actual: string): boolean {
  const expectedMillis = Date.parse(expected);
  const actualMillis = Date.parse(actual);
  return Number.isFinite(expectedMillis) && Number.isFinite(actualMillis) &&
    Math.floor(expectedMillis / 1000) === Math.floor(actualMillis / 1000);
}

/** Verifies the persisted backend result against the exact request produced by the payload builder. */
export function verifyMatchFinalizationResponse(
  request: MatchFinalizationRequest,
  scoreboard: MatchScoreboardResponse,
  events: BackendMatchEventResponse[],
): { matches: boolean; reason?: string } {
  const finalState = request.final_state;
  if (scoreboard.status !== 'COMPLETED') return { matches: false, reason: `Backend match status is ${scoreboard.status}, not COMPLETED.` };
  if (scoreboard.side1_games_won !== finalState.side1_games_won || scoreboard.side2_games_won !== finalState.side2_games_won) {
    return { matches: false, reason: 'Backend game totals do not match the saved final state.' };
  }
  if (scoreboard.match_winner !== finalState.match_winner) return { matches: false, reason: 'Backend match winner does not match the saved final state.' };
  if (!Array.isArray(scoreboard.completed_games) || scoreboard.completed_games.length !== finalState.completed_games.length ||
    !finalState.completed_games.every((expected, index) => {
      const actual = scoreboard.completed_games[index];
      return actual?.game_number === expected.game_number && actual.side1_points === expected.side1_points &&
        actual.side2_points === expected.side2_points && actual.game_winner === expected.game_winner;
    })) {
    return { matches: false, reason: 'Backend completed game scores do not match the saved final state.' };
  }
  if (!Array.isArray(events) || events.length !== request.events.length) return { matches: false, reason: 'Backend event count does not match the saved event history.' };

  for (let index = 0; index < request.events.length; index += 1) {
    const expected = request.events[index];
    const actual = events[index];
    const expectedAwardedSide = 'point_awarded_side' in expected ? expected.point_awarded_side : undefined;
    if (actual.event_number !== expected.event_number || actual.event_type !== expected.event_type ||
      (actual.game_number ?? null) !== (expected.game_number ?? null) ||
      (actual.point_awarded_side ?? null) !== (expectedAwardedSide ?? null) ||
      (actual.server ?? null) !== (expected.server ?? null) || (actual.receiver ?? null) !== (expected.receiver ?? null) ||
      (actual.participant_slot ?? null) !== (expected.participant_slot ?? null) ||
      actual.elapsed_seconds !== (expected.elapsed_seconds ?? 0) ||
      !sameBackendTimestamp(expected.recorded_at, actual.recorded_at) ||
      !sameJsonValue(actual.details, expected.details)) {
      return { matches: false, reason: `Backend event ${index + 1} does not match the saved ordered event history.` };
    }
  }
  return { matches: true };
}
