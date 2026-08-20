import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, Select, NumberInput, Textarea, Button, Group } from '@mantine/core';
import { DateInput, TimeInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { useClientiList } from '../clienti/clienti.queries';
import { useAcquistiByCliente } from '../gestionale/acquisti.queries';
import { useCreateAppuntamento } from './appuntamenti.queries';
import { TIPI_APPUNTAMENTO, type TipoAppuntamento } from '../../types/appuntamenti';

const appuntamentoSchema = z
  .object({
    tipo: z.enum(['ONBOARDING', 'VISITA_MISURE', 'ALLENAMENTO_STUDIO', 'ALTRO', 'BLOCCO']),
    clienteId: z.string().optional(),
    acquistoPacchettoId: z.string().optional(),
    data: z.string().min(1, 'Campo obbligatorio'),
    ora: z.string().min(1, 'Campo obbligatorio'),
    durataMinuti: z.number({ error: 'Campo obbligatorio' }).min(5, 'Minimo 5 minuti'),
    note: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.tipo !== 'BLOCCO' && !values.clienteId) {
      ctx.addIssue({ code: 'custom', path: ['clienteId'], message: 'Seleziona un cliente' });
    }
  });

type AppuntamentoFormValues = z.infer<typeof appuntamentoSchema>;

interface AppuntamentoFormModalProps {
  opened: boolean;
  onClose: () => void;
}

const tipoOptions = TIPI_APPUNTAMENTO.map((t) => ({ value: t, label: t }));

export function AppuntamentoFormModal({ opened, onClose }: AppuntamentoFormModalProps) {
  const { data: clientiPage } = useClientiList({ page: 0, size: 200 });
  const createAppuntamento = useCreateAppuntamento();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AppuntamentoFormValues>({
    resolver: zodResolver(appuntamentoSchema),
    defaultValues: {
      tipo: 'ONBOARDING',
      clienteId: '',
      acquistoPacchettoId: '',
      data: '',
      ora: '',
      durataMinuti: 60,
      note: '',
    },
  });

  const tipo = useWatch({ control, name: 'tipo' });
  const clienteId = useWatch({ control, name: 'clienteId' });
  const clienteIdNumber = clienteId ? Number(clienteId) : undefined;

  const { data: acquistiPage } = useAcquistiByCliente(clienteIdNumber as number, { page: 0, size: 100 });
  const acquistiAttivi = (acquistiPage?.content ?? []).filter((a) => a.statoEffettivo === 'ATTIVO');
  const acquistoOptions = acquistiAttivi.map((a) => ({ value: a.id.toString(), label: a.pacchettoNome }));

  const clienteOptions = (clientiPage?.content ?? []).map((c) => ({
    value: c.id.toString(),
    label: `${c.nome} ${c.cognome}`,
  }));

  useEffect(() => {
    if (opened) {
      reset({
        tipo: 'ONBOARDING',
        clienteId: '',
        acquistoPacchettoId: '',
        data: '',
        ora: '',
        durataMinuti: 60,
        note: '',
      });
    }
  }, [opened, reset]);

  useEffect(() => {
    if (tipo === 'BLOCCO') {
      setValue('clienteId', '');
      setValue('acquistoPacchettoId', '');
    }
  }, [tipo, setValue]);

  async function onSubmit(values: AppuntamentoFormValues) {
    try {
      await createAppuntamento.mutateAsync({
        clienteId: values.tipo === 'BLOCCO' ? undefined : Number(values.clienteId),
        acquistoPacchettoId: values.acquistoPacchettoId ? Number(values.acquistoPacchettoId) : undefined,
        tipo: values.tipo,
        dataOraInizio: `${values.data}T${values.ora}:00`,
        durataMinuti: values.durataMinuti,
        note: values.note || undefined,
      });
      notifications.show({ color: 'green', message: 'Appuntamento creato' });
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella creazione' });
    }
  }

  return (
    <Modal opened={opened} onClose={onClose} title="Nuovo appuntamento" centered>
      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          console.error('Validazione fallita:', formErrors);
        })}
      >
        <Stack>
          <Controller
            name="tipo"
            control={control}
            render={({ field }) => (
              <Select
                label="Tipo"
                data={tipoOptions}
                value={field.value}
                onChange={(value) => field.onChange(value as TipoAppuntamento)}
                error={errors.tipo?.message}
              />
            )}
          />

          {tipo !== 'BLOCCO' && (
            <>
              <Controller
                name="clienteId"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Cliente"
                    placeholder="Seleziona"
                    data={clienteOptions}
                    searchable
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    error={errors.clienteId?.message}
                  />
                )}
              />
              <Controller
                name="acquistoPacchettoId"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Pacchetto associato (opzionale)"
                    placeholder={clienteIdNumber ? 'Seleziona' : 'Seleziona prima un cliente'}
                    data={acquistoOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    clearable
                    disabled={!clienteIdNumber}
                  />
                )}
              />
            </>
          )}

          <Group grow>
            <Controller
              name="data"
              control={control}
              render={({ field }) => (
                <DateInput label="Data" value={field.value} onChange={field.onChange} error={errors.data?.message} />
              )}
            />
            <Controller
              name="ora"
              control={control}
              render={({ field }) => (
                <TimeInput label="Ora" value={field.value} onChange={field.onChange} error={errors.ora?.message} />
              )}
            />
          </Group>

          <Controller
            name="durataMinuti"
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Durata (minuti)"
                value={field.value}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                error={errors.durataMinuti?.message}
                min={5}
                step={5}
              />
            )}
          />

          <Textarea label="Note" {...register('note')} />

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Annulla
            </Button>
            <Button type="submit" loading={createAppuntamento.isPending}>
              Crea appuntamento
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}