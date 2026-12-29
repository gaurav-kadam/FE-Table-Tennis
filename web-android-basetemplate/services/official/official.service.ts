import ApiService from '../api/api.service';

class OfficialService {
  async getOfficials(params?: Record<string, any>) {
    return ApiService.get('/officials', params);
  }

  async createOfficial(data: OfficialPayload) {
    return ApiService.post('/official', data);
  }

  async getOfficialById(id: number) {
    return ApiService.get(`/official/${id}`);
  }

  async updateOfficial(id: number, data: Partial<OfficialPayload>) {
    return ApiService.put(`/official/${id}`, data);
  }

  async deleteOfficial(id: number) {
    return ApiService.delete(`/official/${id}`);
}
}

export interface OfficialPayload {
  official_name: string;
  role_title?: string;
  mobile?: string | null;
  email?: string | null;
  state: string;
  city: string;
  date_of_birth?: string | null;
  gender?: string | null;
}

export default new OfficialService();
