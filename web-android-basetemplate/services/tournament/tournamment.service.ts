import ApiService from '../api/api.service';
import type { TournamentFormData } from '../../constants/tournament';
import type { Tournament } from './tournament.type';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isTournament = (value: unknown): value is Tournament =>
  isRecord(value) && typeof value.id === 'number' && typeof value.tournament_name === 'string' &&
  typeof value.start_date === 'string' && typeof value.end_date === 'string' &&
  typeof value.state === 'string' && typeof value.city === 'string' && typeof value.venue === 'string' &&
  typeof value.section === 'string' && typeof value.gender === 'string' &&
  typeof value.tournament_code === 'string' && typeof value.is_active === 'boolean';

function tournamentPage(response: unknown): { items: Tournament[]; totalPages: number } | null {
  if (!isRecord(response) || response.success !== true || !isRecord(response.data) ||
    !Array.isArray(response.data.items) || typeof response.data.total_pages !== 'number') return null;
  const items = response.data.items.filter(isTournament);
  return { items, totalPages: response.data.total_pages };
}

class TournamentService {

  async getTournaments(params?: Record<string, any>) {
    return ApiService.get('/tournaments', params);
  }

  async getTournamentByCode(code: string): Promise<Tournament | null> {
    const firstPage = tournamentPage(await this.getTournaments({ page: 1, page_size: 100 }));
    if (!firstPage) throw new Error('Unable to load tournaments.');

    const firstMatch = firstPage.items.find((tournament) => tournament.tournament_code === code);
    if (firstMatch) return firstMatch;

    for (let page = 2; page <= firstPage.totalPages; page += 1) {
      const response = tournamentPage(await this.getTournaments({ page, page_size: 100 }));
      if (!response) throw new Error('Unable to load tournaments.');
      const tournament = response.items.find((item) => item.tournament_code === code);
      if (tournament) return tournament;
    }
    return null;
  }

  async getTournamentById(id: number) {
    return ApiService.get(`/tournament/${id}`);
}

  async createTournament(payload: TournamentFormData) {
    return ApiService.post('/tournament', payload);
  }

  async updateTournament(id: number, payload: Partial<TournamentFormData>) {
    return ApiService.put(`/tournament/${id}`, payload);
}

  async deleteTournament(id: number) {
    return ApiService.delete(`/tournament/${id}`);
}

}

export default new TournamentService();
