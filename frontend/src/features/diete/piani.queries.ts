import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchPianiByCliente,
  fetchPianiTemplate,
  fetchPiano,
  createPiano,
  updatePiano,
  duplicaPiano,
  type PianiListParams,
} from '../../api/diete.api';
import type { PianoAlimentareRequest, PianoDuplicaRequest } from '../../types/diete';

export const pianiKeys = {
  all: ['piani-alimentari'] as const,
  listByCliente: (clienteId: number, params: PianiListParams) =>
    [...pianiKeys.all, 'list', clienteId, params] as const,
  template: (params: PianiListParams) => [...pianiKeys.all, 'template', params] as const,
  detail: (id: number) => [...pianiKeys.all, 'detail', id] as const,
};

export function usePianiByCliente(clienteId: number, params: PianiListParams) {
  return useQuery({
    queryKey: pianiKeys.listByCliente(clienteId, params),
    queryFn: () => fetchPianiByCliente(clienteId, params),
    placeholderData: (previousData) => previousData,
    enabled: Number.isFinite(clienteId),
  });
}

export function usePianiTemplate(params: PianiListParams) {
  return useQuery({
    queryKey: pianiKeys.template(params),
    queryFn: () => fetchPianiTemplate(params),
    placeholderData: (previousData) => previousData,
  });
}

export function usePiano(id: number | undefined) {
  return useQuery({
    queryKey: pianiKeys.detail(id ?? -1),
    queryFn: () => fetchPiano(id as number),
    enabled: id !== undefined,
  });
}

export function useCreatePiano() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PianoAlimentareRequest) => createPiano(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pianiKeys.all }),
  });
}

export function useUpdatePiano() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PianoAlimentareRequest }) => updatePiano(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: pianiKeys.all });
      queryClient.invalidateQueries({ queryKey: pianiKeys.detail(variables.id) });
    },
  });
}

export function useDuplicaPiano() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PianoDuplicaRequest }) => duplicaPiano(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pianiKeys.all }),
  });
}