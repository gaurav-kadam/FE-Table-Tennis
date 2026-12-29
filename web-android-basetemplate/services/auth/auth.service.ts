import ApiService from '../api/api.service';
import { SessionService } from './session.service';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role?: {
    role_id: number;
    role_name: string;
    is_active: boolean;
  } | null;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  status_code: number;
  data: T;
  errors: unknown[] | null;
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: 'bearer';
  user: AuthUser;
}

const unwrapData = <T>(response: any): T =>
  (response?.data?.data ?? response?.data ?? response) as T;

class AuthService {
  async register(name: string, email: string, password: string) {
    const response = await ApiService.post<ApiEnvelope<AuthUser>>('/auth/register', {
      name,
      email,
      password,
    });
    return unwrapData<AuthUser>(response);
  }

  async login(email: string, password: string) {
    const response = await ApiService.post<ApiEnvelope<{ message: string }>>(
      '/auth/login',
      { email, password },
    );
    return unwrapData<{ message: string }>(response);
  }

  async verifyOtp(email: string, otp: string) {
    const response = await ApiService.post<ApiEnvelope<TokenResponse>>(
      '/auth/verify-otp',
      { email, otp },
    );
    const authData = unwrapData<TokenResponse>(response);
    const token = authData.access_token;

    if (!token || !authData.refresh_token || !authData.user) {
      throw new Error('OTP verification response is missing session information.');
    }

    await SessionService.saveSession(token, authData.refresh_token, authData.user);
    return authData;
  }

  async logout() {
    await SessionService.clear({ notify: false });
  }

  getToken() {
    return SessionService.getAccessToken();
  }

  getUser<T = any>() {
    return SessionService.getUser<T>();
  }

  async isAuthenticated() {
    const [token, user] = await Promise.all([this.getToken(), this.getUser()]);
    return Boolean(token && user);
  }
}

export default new AuthService();
