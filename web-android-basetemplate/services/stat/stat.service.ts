import ApiService from '../api/api.service';

class StatService {


  async downloadPlayerGoalReport(tournamentCode: string) {
    return ApiService.post('/stats/player-goals/report', {
      tournament_code: tournamentCode,
    }, {
      responseType: 'arraybuffer',
    });
  }
}

export default new StatService();
