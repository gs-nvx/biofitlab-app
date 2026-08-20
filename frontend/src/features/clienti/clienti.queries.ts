import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchClienti,
  fetchCliente,
  createCliente,
  updateCliente,
  type ClientiListParams,
} from '../../api/clienti.api';
import type { CreateClienteRequest, UpdateClienteRequest } from '../../types/clienti';

export const clientiKeys = {
  all: ['clienti'] as const,
  list: (params: ClientiListParams) => [...clientiKeys.all, 'list', params] as const,
  detail: (id: number) => [...clientiKeys.all, 'detail', id] as const,
};

export function useClientiList(params: ClientiListParams) {
  return useQuery({
    queryKey: clientiKeys.list(params),
    queryFn: () => fetchClienti(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useCliente(id: number) {
  return useQuery({
    queryKey: clientiKeys.detail(id),
    queryFn: () => fetchCliente(id),
    enabled: Number.isFinite(id),
  });
}

export function useCreateCliente() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateClienteRequest) => createCliente(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientiKeys.all });
    },
  });
}

export function useUpdateCliente() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateClienteRequest }) => updateCliente(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: clientiKeys.all });
      queryClient.invalidateQueries({ queryKey: clientiKeys.detail(variables.id) });
    },
  });
}