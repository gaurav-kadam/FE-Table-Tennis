import ApiService from '../api/api.service';
import type { Player, PlayerPayload } from './player.type';

class PlayerService {
  getPlayers(params?: Record<string, unknown>) {
    return ApiService.get('/players', params);
  }

  getPlayerById(id: number) {
    return ApiService.get<Player>(`/player/${id}`);
  }

  createPlayer(payload: PlayerPayload) {
    return ApiService.post<Player>('/player', payload);
  }

  updatePlayer(id: number, payload: Partial<PlayerPayload>) {
    return ApiService.put<Player>(`/player/${id}`, payload);
  }

  deletePlayer(id: number) {
    return ApiService.delete(`/player/${id}`);
  }
}

export default new PlayerService();
