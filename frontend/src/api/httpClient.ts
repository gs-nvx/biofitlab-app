import axios from 'axios';

import type { ApiError } from '../types/common';

const TOKEN_STORAGE_KEY = 'biofitlab_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

httpClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredToken();
      localStorage.removeItem('biofitlab_auth');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    const apiError: ApiError | undefined = error.response?.data;
    return Promise.reject(apiError ?? error);
  },
);