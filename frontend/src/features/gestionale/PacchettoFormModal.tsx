import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, TextInput, Textarea, Select, NumberInput, Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useCreatePacchetto, useUpdatePacchetto } from './pacchetti.queries';
import { TIPI_CONSUMO_PACCHETTO, type PacchettoResponse, type TipoConsumoPacchetto } from '../../types/gestionale';

const pacchettoSchema = z
  .object({
    nome: z.string().min(1, 'Campo obbligatorio'),
    descrizione: z.string().optional(),
    prezzoListino: z.number({ error: 'Campo obbligatorio' }).min(0.01, 'Deve essere maggiore di zero'),
    diciturafattura: z.string().optional(),
    tipoConsumo: z.enum(['A_INCONTRI', 'A_DURATA', 'INCONTRO_SINGOLO']),
    numeroIncontriInclusi: z.number().nullable().optional(),
    durataMesi: z.number().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tipoConsumo === 'A_INCONTRI' && !data.numeroIncontriInclusi) {
      ctx.addIssue({
        code: 'custom',
        path: ['numeroIncontriInclusi'],
        message: 'Obbligatorio per pacchetti a incontri',
      });
    }
    if (data.tipoConsumo === 'A_DURATA' && !data.durataMesi) {
      ctx.addIssue({ code: 'custom', path: ['durataMesi'], message: 'Obbligatorio per pacchetti a durata' });
    }
  });

type PacchettoFormValues = z.infer<typeof pacchettoSchema>;

interface PacchettoFormModalProps {
  opened: boolean;
  onClose: () => void;
  pacchetto?: PacchettoResponse | null;
}

const tipoConsumoOptions = TIPI_CONSUMO_PACCHETTO.map((t) => ({ value: t, label: t }));

export function PacchettoFormModal({ opened, onClose, pacchetto }: PacchettoFormModalProps) {
  const createPacchetto = useCreatePacchetto();
  const updatePacchetto = useUpdatePacchetto();
  const isEditing = Boolean(pacchetto);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<PacchettoFormValues>({
    resolver: zodResolver(pacchettoSchema),
  });

  const tipoConsumo = useWatch({ control, name: 'tipoConsumo' });

  useEffect(() => {
    if (opened) {
      reset({
        nome: pacchetto?.nome ?? '',
        descrizione: pacchetto?.descrizione ?? '',
        prezzoListino: pacchetto?.prezzoListino ?? 0,
        diciturafattura: pacchetto?.diciturafattura ?? '',
        tipoConsumo: pacchetto?.tipoConsumo ?? 'A_INCONTRI',
        numeroIncontriInclusi: pacchetto?.numeroIncontriInclusi,
        durataMesi: pacchetto?.durataMesi,
      });
    }
  }, [opened, pacchetto, reset]);

  async function onSubmit(values: PacchettoFormValues) {
    const payload = {
      nome: values.nome,
      descrizione: values.descrizione || undefined,
      prezzoListino: values.prezzoListino,
      diciturafattura: values.diciturafattura || undefined,
      tipoConsumo: values.tipoConsumo,
      numeroIncontriInclusi: values.tipoConsumo === 'A_INCONTRI' ? (values.numeroIncontriInclusi ?? undefined) : undefined,
      durataMesi: values.tipoConsumo === 'A_DURATA' ? (values.durataMesi ?? undefined) : undefined,
    };

    try {
      if (isEditing && pacchetto) {
        await updatePacchetto.mutateAsync({ id: pacchetto.id, payload });
        notifications.show({ color: 'green', message: 'Pacchetto aggiornato' });
      } else {
        await createPacchetto.mutateAsync(payload);
        notifications.show({ color: 'green', message: 'Pacchetto creato' });
      }
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
  }

  const isPending = createPacchetto.isPending || updatePacchetto.isPending;

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Modifica pacchetto' : 'Nuovo pacchetto'} centered>
      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          console.error('Validazione fallita:', formErrors);
        })}
      >
        <Stack>
          <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
          <Textarea label="Descrizione" {...register('descrizione')} />

          <Controller
            name="prezzoListino"
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Prezzo di listino (€)"
                value={field.value}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                error={errors.prezzoListino?.message}
                decimalScale={2}
                min={0}
              />
            )}
          />

          <TextInput
            label="Dicitura fattura"
            description="Testo precompilato nella riga fattura (modificabile in seguito)"
            {...register('diciturafattura')}
          />

          <Controller
            name="tipoConsumo"
            control={control}
            render={({ field }) => (
              <Select
                label="Tipo di consumo"
                data={tipoConsumoOptions}
                value={field.value}
                onChange={(value) => field.onChange(value as TipoConsumoPacchetto)}
                error={errors.tipoConsumo?.message}
              />
            )}
          />

          {tipoConsumo === 'A_INCONTRI' && (
            <Controller
              name="numeroIncontriInclusi"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Numero incontri inclusi"
                  value={field.value ?? ''}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                  error={errors.numeroIncontriInclusi?.message}
                  min={1}
                />
              )}
            />
          )}

          {tipoConsumo === 'A_DURATA' && (
            <Controller
              name="durataMesi"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Durata (mesi)"
                  value={field.value ?? ''}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                  error={errors.durataMesi?.message}
                  min={1}
                />
              )}
            />
          )}

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={isPending}>
              {isEditing ? 'Salva modifiche' : 'Crea pacchetto'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}