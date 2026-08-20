import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchEsercizi,
  fetchGruppiMuscolari,
  createEsercizio,
  updateEsercizio,
  deleteEsercizio,
  uploadEsercizioVideo,
  type EserciziListParams,
} from '../../api/allenamenti.api';
import type { EsercizioRequest } from '../../types/allenamenti';

export const eserciziKeys = {
  all: ['esercizi'] as const,
  list: (params: EserciziListParams) => [...eserciziKeys.all, 'list', params] as const,
  gruppiMuscolari: ['gruppi-muscolari'] as const,
};

export function useEserciziList(params: EserciziListParams) {
  return useQuery({
    queryKey: eserciziKeys.list(params),
    queryFn: () => fetchEsercizi(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useGruppiMuscolari() {
  return useQuery({
    queryKey: eserciziKeys.gruppiMuscolari,
    queryFn: fetchGruppiMuscolari,
    staleTime: 60 * 60_000,
  });
}

export function useCreateEsercizio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EsercizioRequest) => createEsercizio(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eserciziKeys.all }),
  });
}

export function useUpdateEsercizio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EsercizioRequest }) => updateEsercizio(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eserciziKeys.all }),
  });
}

export function useDeleteEsercizio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteEsercizio(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eserciziKeys.all }),
  });
}

export function useUploadEsercizioVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => uploadEsercizioVideo(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eserciziKeys.all }),
  });
}