import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAppuntamenti,
  createAppuntamento,
  confermaAppuntamento,
  rifiutaAppuntamento,
  annullaAppuntamento,
  completaAppuntamento,
} from '../../api/appuntamenti.api';
import type { AppuntamentiListParams, AppuntamentoRequest } from '../../types/appuntamenti';

export const appuntamentiKeys = {
  all: ['appuntamenti'] as const,
  list: (params: AppuntamentiListParams) => [...appuntamentiKeys.all, 'list', params] as const,
};

export function useAppuntamentiList(params: AppuntamentiListParams) {
  return useQuery({
    queryKey: appuntamentiKeys.list(params),
    queryFn: () => fetchAppuntamenti(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateAppuntamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AppuntamentoRequest) => createAppuntamento(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appuntamentiKeys.all }),
  });
}

export function useConfermaAppuntamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => confermaAppuntamento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appuntamentiKeys.all }),
  });
}

export function useRifiutaAppuntamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rifiutaAppuntamento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appuntamentiKeys.all }),
  });
}

export function useAnnullaAppuntamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => annullaAppuntamento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appuntamentiKeys.all }),
  });
}

export function useCompletaAppuntamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => completaAppuntamento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appuntamentiKeys.all }),
  });
}