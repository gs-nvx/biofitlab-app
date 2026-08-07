import { httpClient } from './httpClient';
import type { Ruolo } from '../types/common';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
  ruolo: Ruolo;
}

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await httpClient.post<LoginResponse>('/api/v1/auth/login', payload);
  return data;
}