import { httpClient } from './httpClient';
import type { PageResponse } from '../types/common';
import type {
  PacchettoResponse,
  PacchettoRequest,
  AcquistoPacchettoResponse,
  AcquistoRequest,
  DocumentoRequest,
  DocumentoResponse,
  DocumentiListParams,
  StatoPagamento,
  DashboardResponse,
  DashboardParams,
} from '../types/gestionale';

export async function fetchPacchetti(): Promise<PacchettoResponse[]> {
  const { data } = await httpClient.get<PacchettoResponse[]>('/api/v1/gestionale/pacchetti');
  return data;
}

export async function createPacchetto(payload: PacchettoRequest): Promise<PacchettoResponse> {
  const { data } = await httpClient.post<PacchettoResponse>('/api/v1/gestionale/pacchetti', payload);
  return data;
}

export async function updatePacchetto(id: number, payload: PacchettoRequest): Promise<PacchettoResponse> {
  const { data } = await httpClient.put<PacchettoResponse>(`/api/v1/gestionale/pacchetti/${id}`, payload);
  return data;
}

export interface AcquistiListParams {
  page: number;
  size: number;
}

export async function fetchAcquistiByCliente(
  clienteId: number,
  params: AcquistiListParams,
): Promise<PageResponse<AcquistoPacchettoResponse>> {
  const { data } = await httpClient.get<PageResponse<AcquistoPacchettoResponse>>(
    `/api/v1/gestionale/acquisti/cliente/${clienteId}`,
    { params },
  );
  return data;
}

export async function fetchAcquistiNonFatturati(clienteId: number): Promise<AcquistoPacchettoResponse[]> {
  const { data } = await httpClient.get<AcquistoPacchettoResponse[]>(
    `/api/v1/gestionale/acquisti/cliente/${clienteId}/non-fatturati`,
  );
  return data;
}

export async function createAcquisto(payload: AcquistoRequest): Promise<AcquistoPacchettoResponse> {
  const { data } = await httpClient.post<AcquistoPacchettoResponse>('/api/v1/gestionale/acquisti', payload);
  return data;
}

export async function segnaIncontro(id: number): Promise<AcquistoPacchettoResponse> {
  const { data } = await httpClient.post<AcquistoPacchettoResponse>(`/api/v1/gestionale/acquisti/${id}/incontro`);
  return data;
}

export async function annullaAcquisto(id: number): Promise<AcquistoPacchettoResponse> {
  const { data } = await httpClient.post<AcquistoPacchettoResponse>(`/api/v1/gestionale/acquisti/${id}/annulla`);
  return data;
}

export async function fetchDocumenti(params: DocumentiListParams): Promise<PageResponse<DocumentoResponse>> {
  const { data } = await httpClient.get<PageResponse<DocumentoResponse>>('/api/v1/gestionale/documenti', {
    params,
  });
  return data;
}

export async function fetchDocumento(id: number): Promise<DocumentoResponse> {
  const { data } = await httpClient.get<DocumentoResponse>(`/api/v1/gestionale/documenti/${id}`);
  return data;
}

export async function createDocumento(payload: DocumentoRequest): Promise<DocumentoResponse> {
  const { data } = await httpClient.post<DocumentoResponse>('/api/v1/gestionale/documenti', payload);
  return data;
}

export async function updatePagamento(
  id: number,
  statoPagamento: StatoPagamento,
): Promise<DocumentoResponse> {
  const { data } = await httpClient.put<DocumentoResponse>(`/api/v1/gestionale/documenti/${id}/pagamento`, {
    statoPagamento,
  });
  return data;
}

export async function fetchDocumentoPdfBlob(id: number): Promise<Blob> {
  const { data } = await httpClient.get(`/api/v1/gestionale/documenti/${id}/pdf`, {
    responseType: 'blob',
  });
  return data;
}

export async function fetchDashboard(params: DashboardParams): Promise<DashboardResponse> {
  const { data } = await httpClient.get<DashboardResponse>('/api/v1/gestionale/dashboard', { params });
  return data;
}