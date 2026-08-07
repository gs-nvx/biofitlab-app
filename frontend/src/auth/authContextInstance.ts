import { createContext } from 'react';

import type { Ruolo } from '../types/common';

export interface AuthContextValue {
  token: string | null;
  email: string | null;
  ruolo: Ruolo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);