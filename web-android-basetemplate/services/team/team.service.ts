import ApiService from '../api/api.service';
import type { TeamFormData } from '../../constants/team';
import type {
  ApiResponse,
  Team,
  TeamCreateRequest,
  TeamListResponseData,
  TeamPlayerEdit,
  TeamUpdateRequest,
} from './team.type';

type TeamListApiResponse = ApiResponse<TeamListResponseData>;

class TeamService {
  async getTeams(params?: Record<string, unknown>): Promise<TeamListApiResponse> {
    return ApiService.get<TeamListApiResponse>('/teams', params);
  }

  async getTeamById(teamId: number): Promise<ApiResponse<Team>> {
    return ApiService.get<ApiResponse<Team>>(`/team/${teamId}`);
  }

  async getTeamByCode(teamCode: string) {
    // Legacy route retained for the existing form until its numeric-ID migration.
    return ApiService.get(`/teams/${teamCode}`);
  }

  /** Legacy Waterpolo compatibility; do not replace with the Table Tennis roster API. */
  async getPlayersByTeamCode(teamCode: string) {
    return ApiService.get(`/teams/code/${teamCode}/players`);
  }

  async getTeamsByTournamentCode(tournamentCode: string) {
    // Legacy helper retained for existing consumers; Table Tennis uses tournament_id.
    return ApiService.get(`/teams/tournament/${tournamentCode}`);
  }

  async createTeam(payload: TeamCreateRequest): Promise<ApiResponse<Team>>;
  async createTeam(payload: TeamFormData): Promise<ApiResponse<Team>>;
  async createTeam(
    payload: TeamCreateRequest | TeamFormData,
  ): Promise<ApiResponse<Team>> {
    if ('team_name' in payload) {
      return ApiService.post<ApiResponse<Team>>('/team', payload);
    }

    // Transitional adapter keeps the old screen type-safe without sending Excel data.
    if (typeof payload.tournamentId !== 'number') {
      throw new Error('Team creation requires a numeric tournament ID.');
    }

    const request: TeamCreateRequest = {
      team_name: payload.teamName,
      short_name: payload.shortName,
      gender: payload.gender,
      state: payload.state,
      city: payload.city,
      section: payload.section,
      head_coach: payload.headCoach,
      coach: payload.coach,
      manager: payload.manager,
      tournament_id: payload.tournamentId,
      player_ids: payload.playerIds ?? [],
    };
    return ApiService.post<ApiResponse<Team>>('/team', request);
  }

  async updateTeam(teamId: number, payload: TeamUpdateRequest): Promise<ApiResponse<Team>>;
  async updateTeam(
    teamCode: string,
    data: TeamFormData,
    players?: TeamPlayerEdit[],
  ): Promise<ApiResponse<Team>>;
  async updateTeam(
    teamId: number | string,
    payload: TeamUpdateRequest | TeamFormData,
    _legacyPlayers?: TeamPlayerEdit[],
  ): Promise<ApiResponse<Team>> {
    if (typeof teamId !== 'number' || 'teamName' in payload) {
      throw new Error('Team updates require a numeric team ID and a backend-shaped request.');
    }
    return ApiService.put<ApiResponse<Team>>(`/team/${teamId}`, payload);
  }

  async deleteTeam(teamId: number) {
    return ApiService.delete(`/team/${teamId}`);
  }

  async restoreTeam(teamId: number): Promise<ApiResponse<Team>> {
    return ApiService.post<ApiResponse<Team>>(`/team/${teamId}/restore`);
  }
}

export default new TeamService();
