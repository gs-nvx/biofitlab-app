import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, TextInput, Textarea, Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useCreateEsercizio, useUpdateEsercizio } from './esercizi.queries';
import type { EsercizioResponse } from '../../types/allenamenti';

const esercizioSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  gruppoMuscolare: z.string().optional(),
  descrizione: z.string().optional(),
  attrezzaturaRichiesta: z.string().optional(),
});

type EsercizioFormValues = z.infer<typeof esercizioSchema>;

interface EsercizioFormModalProps {
  opened: boolean;
  onClose: () => void;
  esercizio?: EsercizioResponse | null;
}

export function EsercizioFormModal({ opened, onClose, esercizio }: EsercizioFormModalProps) {
  const createEsercizio = useCreateEsercizio();
  const updateEsercizio = useUpdateEsercizio();
  const isEditing = Boolean(esercizio);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EsercizioFormValues>({
    resolver: zodResolver(esercizioSchema),
  });

  useEffect(() => {
    if (opened) {
      reset({
        nome: esercizio?.nome ?? '',
        gruppoMuscolare: esercizio?.gruppoMuscolare ?? '',
        descrizione: esercizio?.descrizione ?? '',
        attrezzaturaRichiesta: esercizio?.attrezzaturaRichiesta ?? '',
      });
    }
  }, [opened, esercizio, reset]);

  async function onSubmit(values: EsercizioFormValues) {
    try {
      if (isEditing && esercizio) {
        await updateEsercizio.mutateAsync({ id: esercizio.id, payload: values });
        notifications.show({ color: 'green', message: 'Esercizio aggiornato' });
      } else {
        await createEsercizio.mutateAsync(values);
        notifications.show({ color: 'green', message: 'Esercizio creato' });
      }
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
  }

  const isPending = createEsercizio.isPending || updateEsercizio.isPending;

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Modifica esercizio' : 'Nuovo esercizio'} centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
          <TextInput label="Gruppo muscolare" error={errors.gruppoMuscolare?.message} {...register('gruppoMuscolare')} />
          <Textarea label="Descrizione" error={errors.descrizione?.message} {...register('descrizione')} />
          <TextInput
            label="Attrezzatura richiesta"
            error={errors.attrezzaturaRichiesta?.message}
            {...register('attrezzaturaRichiesta')}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={isPending}>
              {isEditing ? 'Salva modifiche' : 'Crea esercizio'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}