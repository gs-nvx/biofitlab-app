import { useMemo, useState, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';

import type { Ruolo } from '../types/common';
import { login as loginApi } from '../api/auth.api';
import { getStoredToken, setStoredToken, clearStoredToken } from '../api/httpClient';
import { AuthContext, type AuthContextValue } from './authContextInstance';

const AUTH_STORAGE_KEY = 'biofitlab_auth';

interface StoredAuth {
  email: string;
  ruolo: Ruolo;
}

interface AuthState {
  token: string | null;
  email: string | null;
  ruolo: Ruolo | null;
}

function isTokenExpired(token: string): boolean {
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return exp !== undefined && exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function getInitialAuthState(): AuthState {
  const token = getStoredToken();
  const rawAuth = localStorage.getItem(AUTH_STORAGE_KEY);

  if (token && rawAuth && !isTokenExpired(token)) {
    try {
      const stored: StoredAuth = JSON.parse(rawAuth);
      return { token, email: stored.email, ruolo: stored.ruolo };
    } catch {
      // JSON corrotto: cade nel cleanup sotto
    }
  }

  clearStoredToken();
  localStorage.removeItem(AUTH_STORAGE_KEY);
  return { token: null, email: null, ruolo: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(getInitialAuthState);

  async function login(email: string, password: string) {
    const response = await loginApi({ email, password });

    setStoredToken(response.token);
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ email: response.email, ruolo: response.ruolo } satisfies StoredAuth),
    );

    setState({ token: response.token, email: response.email, ruolo: response.ruolo });
  }

  function logout() {
    clearStoredToken();
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setState({ token: null, email: null, ruolo: null });
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated: state.token !== null,
      isLoading: false,
      login,
      logout,
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}