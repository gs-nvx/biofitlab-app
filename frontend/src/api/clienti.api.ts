import { httpClient } from './httpClient';
import type { PageResponse } from '../types/common';
import type { ClienteResponse, CreateClienteRequest, UpdateClienteRequest } from '../types/clienti';

export interface ClientiListParams {
  page: number;
  size: number;
}

export async function fetchClienti(params: ClientiListParams): Promise<PageResponse<ClienteResponse>> {
  const { data } = await httpClient.get<PageResponse<ClienteResponse>>('/api/v1/gestionale/clienti', {
    params: { page: params.page, size: params.size },
  });
  return data;
}

export async function fetchCliente(id: number): Promise<ClienteResponse> {
  const { data } = await httpClient.get<ClienteResponse>(`/api/v1/gestionale/clienti/${id}`);
  return data;
}

export async function createCliente(payload: CreateClienteRequest): Promise<ClienteResponse> {
  const { data } = await httpClient.post<ClienteResponse>('/api/v1/gestionale/clienti', payload);
  return data;
}

export async function updateCliente(id: number, payload: UpdateClienteRequest): Promise<ClienteResponse> {
  const { data } = await httpClient.put<ClienteResponse>(`/api/v1/gestionale/clienti/${id}`, payload);
  return data;
}