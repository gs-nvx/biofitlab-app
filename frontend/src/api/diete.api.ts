import { httpClient } from './httpClient';
import type { PageResponse } from '../types/common';
import type {
  CategoriaAlimentoResponse,
  CategoriaAlimentoRequest,
  AlimentoResponse,
  AlimentoRequest,
  PianoAlimentareRequest,
  PianoAlimentareResponse,
  PianoAlimentareSummary,
  PianoDuplicaRequest,
} from '../types/diete';

export async function fetchCategorie(): Promise<CategoriaAlimentoResponse[]> {
  const { data } = await httpClient.get<CategoriaAlimentoResponse[]>('/api/v1/diete/categorie');
  return data;
}

export async function createCategoria(payload: CategoriaAlimentoRequest): Promise<CategoriaAlimentoResponse> {
  const { data } = await httpClient.post<CategoriaAlimentoResponse>('/api/v1/diete/categorie', payload);
  return data;
}

export async function updateCategoria(
  id: number,
  payload: CategoriaAlimentoRequest,
): Promise<CategoriaAlimentoResponse> {
  const { data } = await httpClient.put<CategoriaAlimentoResponse>(`/api/v1/diete/categorie/${id}`, payload);
  return data;
}

export interface AlimentiListParams {
  page: number;
  size: number;
  nome?: string;
  categoriaId?: number;
}

export async function fetchAlimenti(params: AlimentiListParams): Promise<PageResponse<AlimentoResponse>> {
  const { data } = await httpClient.get<PageResponse<AlimentoResponse>>('/api/v1/diete/alimenti', { params });
  return data;
}
export async function createAlimento(payload: AlimentoRequest): Promise<AlimentoResponse> {
  const { data } = await httpClient.post<AlimentoResponse>('/api/v1/diete/alimenti', payload);
  return data;
}

export async function updateAlimento(id: number, payload: AlimentoRequest): Promise<AlimentoResponse> {
  const { data } = await httpClient.put<AlimentoResponse>(`/api/v1/diete/alimenti/${id}`, payload);
  return data;
}

export async function deleteAlimento(id: number): Promise<void> {
  await httpClient.delete(`/api/v1/diete/alimenti/${id}`);
}

export interface PianiListParams {
  page: number;
  size: number;
}

export async function fetchPianiByCliente(
  clienteId: number,
  params: PianiListParams,
): Promise<PageResponse<PianoAlimentareSummary>> {
  const { data } = await httpClient.get<PageResponse<PianoAlimentareSummary>>(
    `/api/v1/diete/piani/cliente/${clienteId}`,
    { params },
  );
  return data;
}

export async function fetchPiano(id: number): Promise<PianoAlimentareResponse> {
  const { data } = await httpClient.get<PianoAlimentareResponse>(`/api/v1/diete/piani/${id}`);
  return data;
}

export async function createPiano(payload: PianoAlimentareRequest): Promise<PianoAlimentareResponse> {
  const { data } = await httpClient.post<PianoAlimentareResponse>('/api/v1/diete/piani', payload);
  return data;
}

export async function updatePiano(
  id: number,
  payload: PianoAlimentareRequest,
): Promise<PianoAlimentareResponse> {
  const { data } = await httpClient.put<PianoAlimentareResponse>(`/api/v1/diete/piani/${id}`, payload);
  return data;
}

export async function fetchPianiTemplate(params: PianiListParams): Promise<PageResponse<PianoAlimentareSummary>> {
  const { data } = await httpClient.get<PageResponse<PianoAlimentareSummary>>('/api/v1/diete/piani/template', {
    params,
  });
  return data;
}

export async function duplicaPiano(
  id: number,
  payload: PianoDuplicaRequest,
): Promise<PianoAlimentareResponse> {
  const { data } = await httpClient.post<PianoAlimentareResponse>(`/api/v1/diete/piani/${id}/duplica`, payload);
  return data;
}