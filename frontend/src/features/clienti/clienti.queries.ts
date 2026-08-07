import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchClienti, fetchCliente, createCliente, type ClientiListParams } from '../../api/clienti.api';
import type { CreateClienteRequest } from '../../types/clienti';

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