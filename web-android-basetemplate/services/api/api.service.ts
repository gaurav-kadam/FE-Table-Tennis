import axios, { type AxiosRequestConfig } from 'axios';
import { environment } from '../../environment/environment';
import { setupInterceptors } from './interceptor';

const api = axios.create({
  baseURL: environment.API_URL,
  timeout: 30_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

setupInterceptors(api);

class ApiService {
  async get<T = any>(url: string, params?: Record<string, unknown>) {
    const response = await api.get<T>(url, { params });
    return response.data;
  }

  async post<T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    const response = await api.post<T>(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    const response = await api.put<T>(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    const response = await api.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig) {
    const response = await api.delete<T>(url, config);
    return response.data;
  }
}

export { api };
export default new ApiService();
