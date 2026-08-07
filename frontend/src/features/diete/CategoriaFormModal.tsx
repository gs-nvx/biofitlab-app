import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, TextInput, Select, Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useCreateCategoria, useUpdateCategoria } from './categorie.queries';
import { NUTRIENTI_RIFERIMENTO, type CategoriaAlimentoResponse, type NutrienteRiferimento } from '../../types/diete';

const categoriaSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  nutrienteRiferimento: z.enum(['PROTEINE', 'CARBOIDRATI', 'LIPIDI', 'LIBERA']),
});

type CategoriaFormValues = z.infer<typeof categoriaSchema>;

interface CategoriaFormModalProps {
  opened: boolean;
  onClose: () => void;
  categoria?: CategoriaAlimentoResponse | null;
}

const nutrienteOptions = NUTRIENTI_RIFERIMENTO.map((n) => ({ value: n, label: n }));

export function CategoriaFormModal({ opened, onClose, categoria }: CategoriaFormModalProps) {
  const createCategoria = useCreateCategoria();
  const updateCategoria = useUpdateCategoria();
  const isEditing = Boolean(categoria);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoriaFormValues>({
    resolver: zodResolver(categoriaSchema),
  });

  useEffect(() => {
    if (opened) {
      reset({
        nome: categoria?.nome ?? '',
        nutrienteRiferimento: categoria?.nutrienteRiferimento ?? 'LIBERA',
      });
    }
  }, [opened, categoria, reset]);

  async function onSubmit(values: CategoriaFormValues) {
    try {
      if (isEditing && categoria) {
        await updateCategoria.mutateAsync({ id: categoria.id, payload: values });
        notifications.show({ color: 'green', message: 'Categoria aggiornata' });
      } else {
        await createCategoria.mutateAsync(values);
        notifications.show({ color: 'green', message: 'Categoria creata' });
      }
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
  }

  const isPending = createCategoria.isPending || updateCategoria.isPending;

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Modifica categoria' : 'Nuova categoria'} centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
          <Controller
            name="nutrienteRiferimento"
            control={control}
            render={({ field }) => (
              <Select
                label="Nutriente di riferimento"
                description="Nutriente mantenuto costante nel calcolo delle alternative"
                data={nutrienteOptions}
                value={field.value}
                onChange={(value) => field.onChange(value as NutrienteRiferimento)}
                error={errors.nutrienteRiferimento?.message}
              />
            )}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={isPending}>
              {isEditing ? 'Salva modifiche' : 'Crea categoria'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}