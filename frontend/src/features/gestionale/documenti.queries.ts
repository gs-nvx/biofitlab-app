import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchDocumenti,
  fetchDocumento,
  createDocumento,
  updatePagamento,
} from '../../api/gestionale.api';
import type { DocumentiListParams } from '../../types/gestionale';
import type { DocumentoRequest, StatoPagamento } from '../../types/gestionale';
import { acquistiKeys } from './acquisti.queries';

export const documentiKeys = {
  all: ['documenti'] as const,
  list: (params: DocumentiListParams) => [...documentiKeys.all, 'list', params] as const,
  detail: (id: number) => [...documentiKeys.all, 'detail', id] as const,
};

export function useDocumentiList(params: DocumentiListParams) {
  return useQuery({
    queryKey: documentiKeys.list(params),
    queryFn: () => fetchDocumenti(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useDocumento(id: number | undefined) {
  return useQuery({
    queryKey: documentiKeys.detail(id ?? -1),
    queryFn: () => fetchDocumento(id as number),
    enabled: id !== undefined,
  });
}

export function useCreateDocumento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DocumentoRequest) => createDocumento(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: documentiKeys.all });
      // Gli acquisti appena fatturati escono dalla lista "non fatturati" del cliente
      queryClient.invalidateQueries({ queryKey: acquistiKeys.nonFatturati(variables.clienteId) });
      queryClient.invalidateQueries({ queryKey: acquistiKeys.all });
    },
  });
}

export function useUpdatePagamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, statoPagamento }: { id: number; statoPagamento: StatoPagamento }) =>
      updatePagamento(id, statoPagamento),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: documentiKeys.all });
      queryClient.invalidateQueries({ queryKey: documentiKeys.detail(variables.id) });
    },
  });
}