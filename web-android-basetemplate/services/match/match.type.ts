export type MatchType = 'SINGLES' | 'DOUBLES';
export type PlayerSlot = 'PLAYER1' | 'PLAYER2' | 'PLAYER3' | 'PLAYER4';
export type Side = 'SIDE_1' | 'SIDE_2';
export type End = 'END_A' | 'END_B';
export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'COMPLETED';

export interface InitialOrder {
  first_server: PlayerSlot;
  first_receiver: PlayerSlot;
  service_order: PlayerSlot[];
  receiving_order: PlayerSlot[];
}

export interface CurrentGameServingState extends InitialOrder {
  game_number: number;
  current_server: PlayerSlot;
  current_receiver: PlayerSlot;
  ends: Record<Side, End>;
  ends_changed_this_game: boolean;
  deciding_game_receiving_order_changed: boolean;
}

export interface ServingState {
  version: 1;
  match_type: MatchType;
  initial_order: InitialOrder;
  current_game: CurrentGameServingState;
  expedite_active: boolean;
}

export interface MatchCreatePayload {
  match_type: MatchType;
  best_of: 3 | 5 | 7 | 9;
  tournament_code?: string | null;
  match_date?: string | null;
  match_time?: string | null;
  court_no?: string | null;
  match_no?: string | null;
  match_category?: string | null;
  age_category?: string | null;
  gender?: string | null;
  round?: string | null;
  player1_id?: number | null;
  player1_name: string;
  player2_id?: number | null;
  player2_name: string;
  player3_id?: number | null;
  player3_name?: string | null;
  player4_id?: number | null;
  player4_name?: string | null;
  digital_scorer_id?: number | null;
  referee_1_id?: number | null;
  referee_2_id?: number | null;
  umpire_id?: number | null;
  serving_state: ServingState;
}

export interface MatchUpdatePayload {
  status?: 'LIVE';
  match_no?: string;
  court_no?: string;
  round_name?: string;
  match_date?: string;
  match_time?: string;
  match_category?: string;
  age_category?: string;
  gender?: string;
  digital_scorer_id?: number;
  referee_1_id?: number;
  referee_2_id?: number;
  umpire_id?: number;
  is_active?: boolean;
}

export interface CompletedGame {
  game_number: number;
  side1_points: number;
  side2_points: number;
  game_winner: Side;
}

export interface Match {
  id: number;
  match_type: MatchType;
  best_of: 3 | 5 | 7 | 9;
  status: MatchStatus;
  tournament_code?: string | null;
  match_date?: string | null;
  match_time?: string | null;
  match_no?: string | null;
  court_no?: string | null;
  round_name?: string | null;
  match_category?: string | null;
  age_category?: string | null;
  gender?: string | null;
  player1_id?: number | null;
  player1_name: string;
  player2_id?: number | null;
  player2_name: string;
  player3_id?: number | null;
  player3_name?: string | null;
  player4_id?: number | null;
  player4_name?: string | null;
  side1_points?: number | null;
  side2_points?: number | null;
  side1_games_won: number;
  side2_games_won: number;
  match_winner?: Side | null;
  serving_state?: ServingState | null;
  digital_scorer_id?: number | null;
  referee_1_id?: number | null;
  referee_2_id?: number | null;
  umpire_id?: number | null;
  is_active: boolean;
}

export interface MatchListResponse {
  items: Match[];
  total: number;
  page: number;
  page_size: number;
}

export interface MatchApiResponse<T> {
  success: boolean;
  message: string;
  status_code: number;
  data: T | null;
  errors: unknown[] | null;
}

export interface MatchScoreboardResponse {
  match: Match;
  current_game: { game_number: number; side1_points: number; side2_points: number } | null;
  completed_games: CompletedGame[];
  side1_games_won: number;
  side2_games_won: number;
  match_winner: Side | null;
  current_server: PlayerSlot | null;
  current_receiver: PlayerSlot | null;
  status: MatchStatus;
}

export type MatchEventType = 'RALLY' | 'LET' | 'WARNING' | 'PENALTY' | 'CHANGE_OF_END' | 'ORDER_CORRECTION' | 'EXPEDITE_ACTIVATED';
export type ChangeOfEndTrigger = 'BETWEEN_GAMES' | 'DECIDING_GAME_SIDE_REACHED_5';
export type ExpediteActivationReason = 'ELAPSED_10_MINUTES' | 'JOINT_REQUEST';

export type OrderCorrectionDetails =
  | {
      correction_type: 'SERVICE_ORDER' | 'RECEIVING_ORDER';
      expected_server: PlayerSlot;
      actual_server: PlayerSlot;
      expected_receiver: PlayerSlot;
      actual_receiver: PlayerSlot;
    }
  | {
      correction_type: 'ENDS';
      expected_ends: Record<Side, End>;
      actual_ends: Record<Side, End>;
    };

interface FinalMatchEventBase {
  event_number: number;
  recorded_at: string;
  elapsed_seconds?: number | null;
  server?: PlayerSlot | null;
  receiver?: PlayerSlot | null;
  participant_slot?: PlayerSlot | null;
}

export type FinalMatchEvent =
  | (FinalMatchEventBase & {
      event_type: 'RALLY';
      game_number: number;
      point_awarded_side: Side;
      server: PlayerSlot;
      receiver: PlayerSlot;
      elapsed_seconds: number;
      details?: Record<string, unknown> | null;
    })
  | (FinalMatchEventBase & {
      event_type: 'LET';
      game_number: number;
      point_awarded_side?: null;
      details?: Record<string, unknown> | null;
    })
  | (FinalMatchEventBase & {
      event_type: 'WARNING';
      game_number?: number | null;
      participant_slot: PlayerSlot;
      details: { reason: string };
    })
  | (FinalMatchEventBase & {
      event_type: 'PENALTY';
      game_number?: number | null;
      participant_slot: PlayerSlot;
      point_awarded_side: Side;
      details: { reason: string };
    })
  | (FinalMatchEventBase & {
      event_type: 'CHANGE_OF_END';
      game_number: number;
      details: { trigger: ChangeOfEndTrigger };
    })
  | (FinalMatchEventBase & {
      event_type: 'ORDER_CORRECTION';
      game_number: number;
      details: { correction: OrderCorrectionDetails };
    })
  | (FinalMatchEventBase & {
      event_type: 'EXPEDITE_ACTIVATED';
      game_number: number;
      details: { activation_reason: ExpediteActivationReason };
    });

export interface BackendMatchEventResponse {
  id: number;
  event_number: number;
  event_type: MatchEventType;
  game_number: number | null;
  point_awarded_side: Side | null;
  server: PlayerSlot | null;
  receiver: PlayerSlot | null;
  participant_slot: PlayerSlot | null;
  recorded_at: string;
  elapsed_seconds: number;
  details: Record<string, unknown> | null;
}

export interface MatchFinalState {
  side1_games_won: number;
  side2_games_won: number;
  completed_games: CompletedGame[];
  match_winner: Side;
  serving_state: ServingState;
}

export interface MatchFinalizationRequest {
  final_state: MatchFinalState;
  events: FinalMatchEvent[];
}

export type MatchFinalizationResponse = MatchApiResponse<MatchScoreboardResponse>;

export type MatchTimerStatus = 'scheduled' | 'running' | 'paused' | 'completed';
export interface MatchTimerState {
  match_code: string;
  status: MatchTimerStatus;
  timer_started_at: string | null;
  elapsed_seconds: number;
  current_quarter: number;
  quarter_duration_seconds: number;
  timer_updated_at: string | null;
  timer_version: number;
  server_time: string;
  is_complete: boolean;
}
export interface MatchStateEvent {
  type: 'match:state';
  reason: 'initial' | 'started' | 'paused' | 'resumed' | 'reset' | 'quarter_changed' | 'completed';
  data: MatchTimerState;
}
