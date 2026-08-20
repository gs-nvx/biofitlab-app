import { httpClient } from './httpClient';
import type { PageResponse } from '../types/common';
import type {
  EsercizioResponse,
  EsercizioRequest,
  GruppoMuscolare,
  SchedaAllenamentoRequest,
  SchedaAllenamentoResponse,
  SchedaAllenamentoSummary,
  SchedaDuplicaRequest,
} from '../types/allenamenti';

export interface EserciziListParams {
  page: number;
  size: number;
  nome?: string;
  gruppoMuscolare?: GruppoMuscolare;
  attrezzatura?: string;
}

export async function fetchEsercizi(params: EserciziListParams): Promise<PageResponse<EsercizioResponse>> {
  const { data } = await httpClient.get<PageResponse<EsercizioResponse>>('/api/v1/allenamenti/esercizi', {
    params,
  });
  return data;
}

export async function fetchGruppiMuscolari(): Promise<GruppoMuscolare[]> {
  const { data } = await httpClient.get<GruppoMuscolare[]>('/api/v1/allenamenti/esercizi/gruppi-muscolari');
  return data;
}

export async function createEsercizio(payload: EsercizioRequest): Promise<EsercizioResponse> {
  const { data } = await httpClient.post<EsercizioResponse>('/api/v1/allenamenti/esercizi', payload);
  return data;
}

export async function updateEsercizio(id: number, payload: EsercizioRequest): Promise<EsercizioResponse> {
  const { data } = await httpClient.put<EsercizioResponse>(`/api/v1/allenamenti/esercizi/${id}`, payload);
  return data;
}

export async function deleteEsercizio(id: number): Promise<void> {
  await httpClient.delete(`/api/v1/allenamenti/esercizi/${id}`);
}

export async function uploadEsercizioVideo(id: number, file: File): Promise<void> {
  const formData = new FormData();
  formData.append('file', file);
  await httpClient.post(`/api/v1/allenamenti/esercizi/${id}/video`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function fetchEsercizioVideoBlob(id: number): Promise<Blob> {
  const { data } = await httpClient.get(`/api/v1/allenamenti/esercizi/${id}/video`, {
    responseType: 'blob',
  });
  return data;
}

export interface SchedeListParams {
  page: number;
  size: number;
}

export async function fetchSchedeByCliente(
  clienteId: number,
  params: SchedeListParams,
): Promise<PageResponse<SchedaAllenamentoSummary>> {
  const { data } = await httpClient.get<PageResponse<SchedaAllenamentoSummary>>(
    `/api/v1/allenamenti/schede/cliente/${clienteId}`,
    { params },
  );
  return data;
}

export async function fetchSchedeTemplate(
  params: SchedeListParams,
): Promise<PageResponse<SchedaAllenamentoSummary>> {
  const { data } = await httpClient.get<PageResponse<SchedaAllenamentoSummary>>(
    '/api/v1/allenamenti/schede/template',
    { params },
  );
  return data;
}

export async function fetchScheda(id: number): Promise<SchedaAllenamentoResponse> {
  const { data } = await httpClient.get<SchedaAllenamentoResponse>(`/api/v1/allenamenti/schede/${id}`);
  return data;
}

export async function createScheda(payload: SchedaAllenamentoRequest): Promise<SchedaAllenamentoResponse> {
  const { data } = await httpClient.post<SchedaAllenamentoResponse>('/api/v1/allenamenti/schede', payload);
  return data;
}

export async function updateScheda(
  id: number,
  payload: SchedaAllenamentoRequest,
): Promise<SchedaAllenamentoResponse> {
  const { data } = await httpClient.put<SchedaAllenamentoResponse>(`/api/v1/allenamenti/schede/${id}`, payload);
  return data;
}

export async function duplicaScheda(
  id: number,
  payload: SchedaDuplicaRequest,
): Promise<SchedaAllenamentoResponse> {
  const { data } = await httpClient.post<SchedaAllenamentoResponse>(
    `/api/v1/allenamenti/schede/${id}/duplica`,
    payload,
  );
  return data;
}