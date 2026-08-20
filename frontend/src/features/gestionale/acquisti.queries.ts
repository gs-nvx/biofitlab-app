import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAcquistiByCliente,
  fetchAcquistiNonFatturati,
  createAcquisto,
  segnaIncontro,
  annullaAcquisto,
  type AcquistiListParams,
} from '../../api/gestionale.api';
import type { AcquistoRequest } from '../../types/gestionale';

export const acquistiKeys = {
  all: ['acquisti'] as const,
  listByCliente: (clienteId: number, params: AcquistiListParams) =>
    [...acquistiKeys.all, 'list', clienteId, params] as const,
  nonFatturati: (clienteId: number) => [...acquistiKeys.all, 'non-fatturati', clienteId] as const,
};

export function useAcquistiByCliente(clienteId: number, params: AcquistiListParams) {
  return useQuery({
    queryKey: acquistiKeys.listByCliente(clienteId, params),
    queryFn: () => fetchAcquistiByCliente(clienteId, params),
    placeholderData: (previousData) => previousData,
    enabled: Number.isFinite(clienteId),
  });
}

export function useAcquistiNonFatturati(clienteId: number) {
  return useQuery({
    queryKey: acquistiKeys.nonFatturati(clienteId),
    queryFn: () => fetchAcquistiNonFatturati(clienteId),
    enabled: Number.isFinite(clienteId),
  });
}

export function useCreateAcquisto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AcquistoRequest) => createAcquisto(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: acquistiKeys.all }),
  });
}

export function useSegnaIncontro() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => segnaIncontro(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: acquistiKeys.all }),
  });
}

export function useAnnullaAcquisto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => annullaAcquisto(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: acquistiKeys.all }),
  });
}