import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchDisponibilita, createDisponibilita, deleteDisponibilita } from '../../api/appuntamenti.api';
import type { DisponibilitaRequest } from '../../types/appuntamenti';

export const disponibilitaKeys = {
  all: ['disponibilita'] as const,
};

export function useDisponibilitaList() {
  return useQuery({
    queryKey: disponibilitaKeys.all,
    queryFn: fetchDisponibilita,
    staleTime: 5 * 60_000,
  });
}

export function useCreateDisponibilita() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DisponibilitaRequest) => createDisponibilita(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: disponibilitaKeys.all }),
  });
}

export function useDeleteDisponibilita() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteDisponibilita(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: disponibilitaKeys.all }),
  });
}