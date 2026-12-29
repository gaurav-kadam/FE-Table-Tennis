import type { Player } from '../player/player.type';

export interface Team {
  id: number;
  team_code: string;
  team_name: string;
  short_name: string;
  gender: string;
  state: string;
  city: string;
  section: string;
  head_coach: string;
  coach: string;
  manager: string;
  tournament_id: number | null;
  players: Player[];
  is_active: boolean;
}

export interface TeamCreateRequest {
  team_name: string;
  short_name: string;
  gender: string;
  state: string;
  city: string;
  section: string;
  head_coach: string;
  coach: string;
  manager: string;
  tournament_id: number;
  player_ids?: number[];
}

export interface TeamUpdateRequest {
  team_name?: string;
  short_name?: string;
  gender?: string;
  state?: string;
  city?: string;
  section?: string;
  head_coach?: string;
  coach?: string;
  manager?: string;
  tournament_id?: number;
  /** Omit to preserve the roster; [] clears it; IDs replace it. */
  player_ids?: number[];
  is_active?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  status_code: number;
  data: T;
  errors: unknown[] | null;
}

export interface TeamListResponseData {
  items: Team[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/** Legacy Waterpolo roster shape retained for existing consumers. */
export type TeamPlayerEdit = {
  id: number;
  cap_no: number | null;
  first_name: string;
  last_name: string;
};
