import ApiService from '../api/api.service';
import AuthService from '../auth/auth.service';

class UserService {

  async getUsers(params?: Record<string, any>) {
    return ApiService.get('/users', params);
  }

  async getUserById(id: number) {
    return ApiService.get(`/users/${id}`);
  }

  async createUser(payload: any) {
    const roleId = Number(payload.role_id);
    if (!Number.isInteger(roleId) || roleId <= 0) {
      throw new Error('A valid role_id is required to create an admin-managed user.');
    }

    return ApiService.post('/user', { ...payload, role_id: roleId });
  }

  async register(name: string, email: string, password: string) {
    return AuthService.register(name, email, password);
  }

  async updateUser(id: number, payload: any) {
    return ApiService.put(`/users/${id}`, payload);
  }

  async deleteUser(id: number) {
    return ApiService.delete(`/users/${id}`);
  }
}

export default new UserService();
