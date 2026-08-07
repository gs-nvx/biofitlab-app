import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchCategorie, createCategoria, updateCategoria } from '../../api/diete.api';
import type { CategoriaAlimentoRequest } from '../../types/diete';

export const categorieKeys = {
  all: ['categorie-alimento'] as const,
};

export function useCategorieList() {
  return useQuery({
    queryKey: categorieKeys.all,
    queryFn: fetchCategorie,
    staleTime: 5 * 60_000,
  });
}

export function useCreateCategoria() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoriaAlimentoRequest) => createCategoria(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categorieKeys.all }),
  });
}

export function useUpdateCategoria() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CategoriaAlimentoRequest }) =>
      updateCategoria(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categorieKeys.all }),
  });
}