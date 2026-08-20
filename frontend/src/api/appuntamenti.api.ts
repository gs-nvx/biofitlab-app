import { httpClient } from './httpClient';
import type { PageResponse } from '../types/common';
import type {
  DisponibilitaResponse,
  DisponibilitaRequest,
  AppuntamentoResponse,
  AppuntamentoRequest,
  AppuntamentiListParams,
} from '../types/appuntamenti';

export async function fetchDisponibilita(): Promise<DisponibilitaResponse[]> {
  const { data } = await httpClient.get<DisponibilitaResponse[]>('/api/v1/appuntamenti/disponibilita');
  return data;
}

export async function createDisponibilita(payload: DisponibilitaRequest): Promise<DisponibilitaResponse> {
  const { data } = await httpClient.post<DisponibilitaResponse>('/api/v1/appuntamenti/disponibilita', payload);
  return data;
}

export async function deleteDisponibilita(id: number): Promise<void> {
  await httpClient.delete(`/api/v1/appuntamenti/disponibilita/${id}`);
}

export async function fetchAppuntamenti(
  params: AppuntamentiListParams,
): Promise<PageResponse<AppuntamentoResponse>> {
  const { data } = await httpClient.get<PageResponse<AppuntamentoResponse>>('/api/v1/appuntamenti', { params });
  return data;
}

export async function createAppuntamento(payload: AppuntamentoRequest): Promise<AppuntamentoResponse> {
  const { data } = await httpClient.post<AppuntamentoResponse>('/api/v1/appuntamenti', payload);
  return data;
}

export async function confermaAppuntamento(id: number): Promise<AppuntamentoResponse> {
  const { data } = await httpClient.put<AppuntamentoResponse>(`/api/v1/appuntamenti/${id}/conferma`);
  return data;
}

export async function rifiutaAppuntamento(id: number): Promise<AppuntamentoResponse> {
  const { data } = await httpClient.put<AppuntamentoResponse>(`/api/v1/appuntamenti/${id}/rifiuta`);
  return data;
}

export async function annullaAppuntamento(id: number): Promise<AppuntamentoResponse> {
  const { data } = await httpClient.put<AppuntamentoResponse>(`/api/v1/appuntamenti/${id}/annulla`);
  return data;
}

export async function completaAppuntamento(id: number): Promise<AppuntamentoResponse> {
  const { data } = await httpClient.post<AppuntamentoResponse>(`/api/v1/appuntamenti/${id}/completa`);
  return data;
}