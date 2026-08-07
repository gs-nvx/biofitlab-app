import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, TextInput, Select, NumberInput, Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useCreateAlimento, useUpdateAlimento } from './alimenti.queries';
import { useCategorieList } from './categorie.queries';
import type { AlimentoResponse } from '../../types/diete';

const alimentoSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  categoriaId: z.string().min(1, 'Seleziona una categoria'),
  kcal100g: z.number({ error: 'Campo obbligatorio' }).min(0, 'Non pu\u00f2 essere negativo'),
  proteine100g: z.number({ error: 'Campo obbligatorio' }).min(0, 'Non pu\u00f2 essere negativo'),
  carboidrati100g: z.number({ error: 'Campo obbligatorio' }).min(0, 'Non pu\u00f2 essere negativo'),
  lipidi100g: z.number({ error: 'Campo obbligatorio' }).min(0, 'Non pu\u00f2 essere negativo'),
});

type AlimentoFormValues = z.infer<typeof alimentoSchema>;

interface AlimentoFormModalProps {
  opened: boolean;
  onClose: () => void;
  alimento?: AlimentoResponse | null;
}

export function AlimentoFormModal({ opened, onClose, alimento }: AlimentoFormModalProps) {
  const createAlimento = useCreateAlimento();
  const updateAlimento = useUpdateAlimento();
  const { data: categorie } = useCategorieList();
  const isEditing = Boolean(alimento);

  const categoriaOptions = (categorie ?? []).map((c) => ({ value: c.id.toString(), label: c.nome }));

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<AlimentoFormValues>({
    resolver: zodResolver(alimentoSchema),
  });

  useEffect(() => {
    if (opened) {
      reset({
        nome: alimento?.nome ?? '',
        categoriaId: alimento?.categoriaId?.toString() ?? '',
        kcal100g: alimento?.kcal100g ?? 0,
        proteine100g: alimento?.proteine100g ?? 0,
        carboidrati100g: alimento?.carboidrati100g ?? 0,
        lipidi100g: alimento?.lipidi100g ?? 0,
      });
    }
  }, [opened, alimento, reset]);

  async function onSubmit(values: AlimentoFormValues) {
    const payload = {
      nome: values.nome,
      categoriaId: Number(values.categoriaId),
      kcal100g: values.kcal100g,
      proteine100g: values.proteine100g,
      carboidrati100g: values.carboidrati100g,
      lipidi100g: values.lipidi100g,
    };

    try {
      if (isEditing && alimento) {
        await updateAlimento.mutateAsync({ id: alimento.id, payload });
        notifications.show({ color: 'green', message: 'Alimento aggiornato' });
      } else {
        await createAlimento.mutateAsync(payload);
        notifications.show({ color: 'green', message: 'Alimento creato' });
      }
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
  }

  const isPending = createAlimento.isPending || updateAlimento.isPending;

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Modifica alimento' : 'Nuovo alimento'} centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
          <Controller
            name="categoriaId"
            control={control}
            render={({ field }) => (
              <Select
                label="Categoria"
                placeholder="Seleziona"
                data={categoriaOptions}
                searchable
                value={field.value}
                onChange={(value) => field.onChange(value ?? '')}
                error={errors.categoriaId?.message}
              />
            )}
          />
          <Group grow>
            <Controller
              name="kcal100g"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Kcal / 100g"
                  value={field.value}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                  error={errors.kcal100g?.message}
                  decimalScale={1}
                />
              )}
            />
            <Controller
              name="proteine100g"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Proteine / 100g"
                  value={field.value}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                  error={errors.proteine100g?.message}
                  decimalScale={1}
                />
              )}
            />
          </Group>
          <Group grow>
            <Controller
              name="carboidrati100g"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Carboidrati / 100g"
                  value={field.value}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                  error={errors.carboidrati100g?.message}
                  decimalScale={1}
                />
              )}
            />
            <Controller
              name="lipidi100g"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Lipidi / 100g"
                  value={field.value}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                  error={errors.lipidi100g?.message}
                  decimalScale={1}
                />
              )}
            />
          </Group>

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={isPending}>
              {isEditing ? 'Salva modifiche' : 'Crea alimento'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}