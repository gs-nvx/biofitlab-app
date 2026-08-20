import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, Select, NumberInput, Button, Group } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { usePacchettiList } from './pacchetti.queries';
import { useCreateAcquisto } from './acquisti.queries';

const acquistoSchema = z.object({
  pacchettoId: z.string().min(1, 'Seleziona un pacchetto'),
  prezzoPattuito: z.number({ error: 'Campo obbligatorio' }).min(0, 'Non pu\u00f2 essere negativo'),
  dataAcquisto: z.string().min(1, 'Campo obbligatorio'),
});

type AcquistoFormValues = z.infer<typeof acquistoSchema>;

interface AcquistoFormModalProps {
  opened: boolean;
  onClose: () => void;
  clienteId: number;
}

export function AcquistoFormModal({ opened, onClose, clienteId }: AcquistoFormModalProps) {
  const { data: pacchetti } = usePacchettiList();
  const createAcquisto = useCreateAcquisto();

  const pacchettoOptions = (pacchetti ?? []).map((p) => ({ value: p.id.toString(), label: p.nome }));

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AcquistoFormValues>({
    resolver: zodResolver(acquistoSchema),
    defaultValues: {
      pacchettoId: '',
      prezzoPattuito: 0,
      dataAcquisto: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (opened) {
      reset({ pacchettoId: '', prezzoPattuito: 0, dataAcquisto: new Date().toISOString().slice(0, 10) });
    }
  }, [opened, reset]);

  function handlePacchettoChange(value: string | null) {
    setValue('pacchettoId', value ?? '');
    const pacchetto = pacchetti?.find((p) => p.id.toString() === value);
    if (pacchetto) {
      setValue('prezzoPattuito', pacchetto.prezzoListino);
    }
  }

  async function onSubmit(values: AcquistoFormValues) {
    try {
      await createAcquisto.mutateAsync({
        clienteId,
        pacchettoId: Number(values.pacchettoId),
        prezzoPattuito: values.prezzoPattuito,
        dataAcquisto: values.dataAcquisto,
      });
      notifications.show({ color: 'green', message: 'Acquisto registrato' });
      onClose();
    } catch {
      notifications.show({ color: 'red', message: "Errore nella registrazione dell'acquisto" });
    }
  }

  return (
    <Modal opened={opened} onClose={onClose} title="Nuovo acquisto" centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <Controller
            name="pacchettoId"
            control={control}
            render={({ field }) => (
              <Select
                label="Pacchetto"
                placeholder="Seleziona"
                data={pacchettoOptions}
                value={field.value}
                onChange={handlePacchettoChange}
                error={errors.pacchettoId?.message}
              />
            )}
          />
          <Controller
            name="prezzoPattuito"
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Prezzo pattuito (€)"
                description="Precompilato dal listino, modificabile per eventuali sconti"
                value={field.value}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                error={errors.prezzoPattuito?.message}
                decimalScale={2}
                min={0}
              />
            )}
          />
          <Controller
            name="dataAcquisto"
            control={control}
            render={({ field }) => (
              <DateInput
                label="Data acquisto"
                value={field.value}
                onChange={field.onChange}
                error={errors.dataAcquisto?.message}
              />
            )}
          />

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={createAcquisto.isPending}>
              Registra acquisto
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}