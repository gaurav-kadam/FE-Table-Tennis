import ApiService from '../api/api.service';

class LogService {

  async getLogs() {
    return ApiService.get('/log');
  }

  async getLogsByMatchCode(matchcode: string) {
    return ApiService.get(`/log/match/${matchcode}`);
  }

  async getAllLogsByMatchCode(matchcode: string) {
    return ApiService.get(`/log/all/${matchcode}`);
  }

  async getLogById(id: number) {
    return ApiService.get(`/log/${id}`);
  }

  async bulkCreateLogs(logs: any[], matchCode: string) {
    return ApiService.post('/log/bulk', {
      match_code: matchCode,
      logs,
    });
  }

  async createLog(payload: any) {
    return ApiService.post('/log', payload);
  }

  async updateLog(id: number, payload: any) {
    return ApiService.put(`/log/${id}`, payload);
  }

  async deleteLog(id: number) {
    return ApiService.delete(`/log/${id}`);
  }
}

export default new LogService();