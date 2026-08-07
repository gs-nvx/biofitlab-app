import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAlimenti,
  createAlimento,
  updateAlimento,
  deleteAlimento,
  type AlimentiListParams,
} from '../../api/diete.api';
import type { AlimentoRequest } from '../../types/diete';

export const alimentiKeys = {
  all: ['alimenti'] as const,
  list: (params: AlimentiListParams) => [...alimentiKeys.all, 'list', params] as const,
};

export function useAlimentiList(params: AlimentiListParams) {
  return useQuery({
    queryKey: alimentiKeys.list(params),
    queryFn: () => fetchAlimenti(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateAlimento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AlimentoRequest) => createAlimento(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: alimentiKeys.all }),
  });
}

export function useUpdateAlimento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AlimentoRequest }) => updateAlimento(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: alimentiKeys.all }),
  });
}

export function useDeleteAlimento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteAlimento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: alimentiKeys.all }),
  });
}