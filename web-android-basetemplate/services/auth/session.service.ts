import AsyncStorage from '@react-native-async-storage/async-storage';

export const SESSION_KEYS = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token',
  user: 'user',
} as const;

type SessionListener = () => void;
const listeners = new Set<SessionListener>();

export const SessionService = {
  async getAccessToken() {
    return AsyncStorage.getItem(SESSION_KEYS.accessToken);
  },
  async getRefreshToken() {
    return AsyncStorage.getItem(SESSION_KEYS.refreshToken);
  },
  async getUser<T = unknown>(): Promise<T | null> {
    const raw = await AsyncStorage.getItem(SESSION_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      await AsyncStorage.removeItem(SESSION_KEYS.user);
      return null;
    }
  },
  async saveSession(accessToken: string, refreshToken?: string | null, user?: unknown) {
    const pairs: [string, string][] = [[SESSION_KEYS.accessToken, accessToken]];
    if (refreshToken) pairs.push([SESSION_KEYS.refreshToken, refreshToken]);
    if (user) pairs.push([SESSION_KEYS.user, JSON.stringify(user)]);
    await AsyncStorage.multiSet(pairs);
    if (!refreshToken) await AsyncStorage.removeItem(SESSION_KEYS.refreshToken);
    if (!user) await AsyncStorage.removeItem(SESSION_KEYS.user);
  },
  async clear({ notify = true } = {}) {
    await AsyncStorage.multiRemove(Object.values(SESSION_KEYS));
    if (notify) listeners.forEach((listener) => listener());
  },
  subscribe(listener: SessionListener) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};
