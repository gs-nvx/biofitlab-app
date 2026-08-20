import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchPacchetti, createPacchetto, updatePacchetto } from '../../api/gestionale.api';
import type { PacchettoRequest } from '../../types/gestionale';

export const pacchettiKeys = {
  all: ['pacchetti'] as const,
};

export function usePacchettiList() {
  return useQuery({
    queryKey: pacchettiKeys.all,
    queryFn: fetchPacchetti,
    staleTime: 5 * 60_000,
  });
}

export function useCreatePacchetto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PacchettoRequest) => createPacchetto(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pacchettiKeys.all }),
  });
}

export function useUpdatePacchetto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PacchettoRequest }) => updatePacchetto(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pacchettiKeys.all }),
  });
}