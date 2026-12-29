export interface Player {
  id: number;
  player_name: string;
  player_code: string;
  age?: number | null;
  gender: string;
  weight?: number | null;
  category?: string | null;
  state: string;
  city: string;
  mobile?: string | null;
  ranking?: number | null;
  is_active: boolean;
}

export interface PlayerPayload {
  player_name: string;
  gender: string;
  state: string;
  city: string;
  age?: number | null;
  weight?: number | null;
  category?: string | null;
  mobile?: string | null;
  ranking?: number | null;
}
