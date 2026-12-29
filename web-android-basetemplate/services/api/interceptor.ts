import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import LoaderService from '../loader/loader.service';
import { SessionService } from '../auth/session.service';

type RetryableRequest = InternalAxiosRequestConfig & { _retry?: boolean; _skipLoader?: boolean };
let refreshPromise: Promise<string> | null = null;

const isAuthEndpoint = (url?: string) =>
  Boolean(
    url &&
      ['/auth/login', '/auth/register', '/auth/verify-otp', '/auth/refresh'].some(
        (path) => url.split('?')[0].endsWith(path),
      ),
  );

const refreshAccessToken = async (api: AxiosInstance) => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = await SessionService.getRefreshToken();
    if (!refreshToken) throw new Error('Refresh token is unavailable.');

    const response = await api.post(
      '/auth/refresh',
      { refresh_token: refreshToken },
      { _skipLoader: true } as any,
    );
    const payload = response.data?.data ?? response.data ?? response;
    if (!payload.access_token) throw new Error('Refresh response did not contain an access token.');

    const existingUser = await SessionService.getUser();
    await SessionService.saveSession(
      payload.access_token,
      payload.refresh_token ?? refreshToken,
      existingUser ?? undefined,
    );
    return payload.access_token as string;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

export const setupInterceptors = (api: AxiosInstance) => {
  api.interceptors.request.use(
    async (config: RetryableRequest) => {
      if (!config._skipLoader) LoaderService.showLoader();

      const token = await SessionService.getAccessToken();
      if (token && !isAuthEndpoint(config.url)) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }

      if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        config.headers.delete('Content-Type');
      }

      return config;
    },
    (error) => {
      LoaderService.hideLoader();
      return Promise.reject(error);
    },
  );

  api.interceptors.response.use(
    (response) => {
      const config = response.config as RetryableRequest;
      if (!config._skipLoader) LoaderService.hideLoader();
      return response;
    },
    async (error: AxiosError) => {
      const original = error.config as RetryableRequest | undefined;
      if (!original?._skipLoader) LoaderService.hideLoader();

      const status = error.response?.status;
      if (status !== 401 || !original || original._retry || isAuthEndpoint(original.url)) {
        return Promise.reject(error);
      }

      original._retry = true;
      try {
        const accessToken = await refreshAccessToken(api);
        original.headers.set('Authorization', `Bearer ${accessToken}`);
        return api(original);
      } catch (refreshError) {
        await SessionService.clear();
        return Promise.reject(refreshError);
      }
    },
  );
};
