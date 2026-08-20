import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchSchedeByCliente,
  fetchSchedeTemplate,
  fetchScheda,
  createScheda,
  updateScheda,
  duplicaScheda,
  type SchedeListParams,
} from '../../api/allenamenti.api';
import type { SchedaAllenamentoRequest, SchedaDuplicaRequest } from '../../types/allenamenti';

export const schedeKeys = {
  all: ['schede'] as const,
  listByCliente: (clienteId: number, params: SchedeListParams) =>
    [...schedeKeys.all, 'list', clienteId, params] as const,
  template: (params: SchedeListParams) => [...schedeKeys.all, 'template', params] as const,
  detail: (id: number) => [...schedeKeys.all, 'detail', id] as const,
};

export function useSchedeByCliente(clienteId: number, params: SchedeListParams) {
  return useQuery({
    queryKey: schedeKeys.listByCliente(clienteId, params),
    queryFn: () => fetchSchedeByCliente(clienteId, params),
    placeholderData: (previousData) => previousData,
    enabled: Number.isFinite(clienteId),
  });
}

export function useSchedeTemplate(params: SchedeListParams) {
  return useQuery({
    queryKey: schedeKeys.template(params),
    queryFn: () => fetchSchedeTemplate(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useScheda(id: number | undefined) {
  return useQuery({
    queryKey: schedeKeys.detail(id ?? -1),
    queryFn: () => fetchScheda(id as number),
    enabled: id !== undefined,
  });
}

export function useCreateScheda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SchedaAllenamentoRequest) => createScheda(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schedeKeys.all }),
  });
}

export function useUpdateScheda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SchedaAllenamentoRequest }) =>
      updateScheda(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: schedeKeys.all });
      queryClient.invalidateQueries({ queryKey: schedeKeys.detail(variables.id) });
    },
  });
}

export function useDuplicaScheda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SchedaDuplicaRequest }) => duplicaScheda(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schedeKeys.all }),
  });
}