const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const environment = {
  production: process.env.NODE_ENV === 'production',
  API_URL: apiUrl || 'http://localhost:8000/api/v1',
};
