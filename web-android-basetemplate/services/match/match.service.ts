import ApiService from '../api/api.service';
import type { BackendMatchEventResponse, MatchApiResponse, MatchCreatePayload, MatchFinalizationRequest, MatchFinalizationResponse, MatchListResponse, Match, MatchScoreboardResponse, MatchTimerState, MatchUpdatePayload } from './match.type';

const unwrapTimerState = (response: any): MatchTimerState => response?.data ?? response;

class MatchService {
  getMatches(params?: Record<string, unknown>) {
    return ApiService.get<MatchApiResponse<MatchListResponse>>('/matches', params);
  }

  async getMatchesByTournament(tournamentCode: string, _params?: Record<string, unknown>) {
    const first: any = await this.getMatches({ page: 1, page_size: 100 });
    const firstData = first?.data ?? first;
    let items: Match[] = Array.isArray(firstData?.items) ? firstData.items : [];
    const pages = Math.max(1, Math.ceil(Number(firstData?.total ?? items.length) / 100));
    for (let page = 2; page <= pages; page += 1) {
      const next: any = await this.getMatches({ page, page_size: 100 });
      const data = next?.data ?? next;
      if (Array.isArray(data?.items)) items = items.concat(data.items);
    }
    return { data: items.filter((match) => match.tournament_code === tournamentCode) };
  }

  getMatchById(id: number) {
    return ApiService.get<MatchApiResponse<Match>>(`/match/${id}`);
  }

  getMatchScoreboard(matchId: number) {
    return ApiService.get<MatchApiResponse<MatchScoreboardResponse>>(`/match/${matchId}/scoreboard`);
  }

  getMatchEvents(matchId: number) {
    return ApiService.get<MatchApiResponse<BackendMatchEventResponse[]>>(`/match/${matchId}/events`);
  }

  finalizeMatch(matchId: number, payload: MatchFinalizationRequest) {
    return ApiService.post<MatchFinalizationResponse>(`/match/${matchId}/finalize`, payload);
  }

  createMatch(payload: MatchCreatePayload) {
    return ApiService.post<MatchApiResponse<Match>>('/match', payload);
  }

  updateMatch(id: number, payload: MatchUpdatePayload) {
    return ApiService.put<MatchApiResponse<Match>>(`/match/${id}`, payload);
  }

  deleteMatch(id: number) {
    return ApiService.delete(`/match/${id}`);
  }

  async getTimerState(matchCode: string): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.get(`/matches/${matchCode}/timer`));
  }
  async startTimer(matchCode: string): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.post(`/matches/${matchCode}/timer/start`, {}));
  }
  async pauseTimer(matchCode: string, elapsedSeconds?: number): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.post(`/matches/${matchCode}/timer/pause`, { elapsed_seconds: elapsedSeconds }));
  }
  async resumeTimer(matchCode: string): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.post(`/matches/${matchCode}/timer/resume`, {}));
  }
  async resetTimer(matchCode: string): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.post(`/matches/${matchCode}/timer/reset`, {}));
  }
  async saveScoresheetData(matchCode: string, payload: any) {
    return ApiService.post(`/matches/${matchCode}/scoresheet-data`, payload);
  }
  getScoresheetData(matchCode: string) {
    return ApiService.get(`/matches/${matchCode}/scoresheet-data`);
  }
  async advanceQuarter(matchCode: string, nextQuarter?: number): Promise<MatchTimerState> {
    return unwrapTimerState(await ApiService.post(`/matches/${matchCode}/timer/quarter/advance`, nextQuarter != null ? { next_quarter: nextQuarter } : {}));
  }
}

export default new MatchService();
