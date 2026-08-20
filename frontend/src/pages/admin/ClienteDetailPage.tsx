import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Stack, Title, Group, TextInput, Textarea, Select, Button, Loader, Paper, Divider } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { useCliente, useUpdateCliente } from '../../features/clienti/clienti.queries';
import type { StatoCliente } from '../../types/clienti';

const clienteUpdateSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  cognome: z.string().min(1, 'Campo obbligatorio'),
  stato: z.enum(['ATTIVO', 'SOSPESO', 'CESSATO']),
  dataInizioCollaborazione: z.string().nullable().optional(),
  noteAdmin: z.string().optional(),
  codiceFiscale: z.string().optional(),
  partitaIva: z.string().optional(),
  indirizzo: z.string().optional(),
  citta: z.string().optional(),
  cap: z.string().optional(),
  provincia: z.string().optional(),
  pec: z.string().optional(),
  codiceSdi: z.string().optional(),
});

type ClienteUpdateFormValues = z.infer<typeof clienteUpdateSchema>;

function toOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function ClienteDetailPage() {
  const { clienteId } = useParams<{ clienteId: string }>();
  const clienteIdNumber = Number(clienteId);
  const navigate = useNavigate();

  const { data: cliente, isLoading } = useCliente(clienteIdNumber);
  const updateCliente = useUpdateCliente();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClienteUpdateFormValues>({
    resolver: zodResolver(clienteUpdateSchema),
  });

  useEffect(() => {
    if (cliente) {
      reset({
        nome: cliente.nome,
        cognome: cliente.cognome,
        stato: cliente.stato,
        dataInizioCollaborazione: cliente.dataInizioCollaborazione,
        noteAdmin: cliente.noteAdmin ?? '',
        codiceFiscale: cliente.codiceFiscale ?? '',
        partitaIva: cliente.partitaIva ?? '',
        indirizzo: cliente.indirizzo ?? '',
        citta: cliente.citta ?? '',
        cap: cliente.cap ?? '',
        provincia: cliente.provincia ?? '',
        pec: cliente.pec ?? '',
        codiceSdi: cliente.codiceSdi ?? '',
      });
    }
  }, [cliente, reset]);

  async function onSubmit(values: ClienteUpdateFormValues) {
    try {
        await updateCliente.mutateAsync({
        id: clienteIdNumber,
        payload: {
            nome: values.nome,
            cognome: values.cognome,
            stato: values.stato,
            dataInizioCollaborazione: values.dataInizioCollaborazione ?? undefined,
            noteAdmin: toOptional(values.noteAdmin),
            codiceFiscale: toOptional(values.codiceFiscale),
            partitaIva: toOptional(values.partitaIva),
            indirizzo: toOptional(values.indirizzo),
            citta: toOptional(values.citta),
            cap: toOptional(values.cap),
            provincia: toOptional(values.provincia),
            pec: toOptional(values.pec),
            codiceSdi: toOptional(values.codiceSdi),
        },
        });
        notifications.show({ color: 'green', message: 'Cliente aggiornato' });
    } catch {
        notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
}
  if (isLoading || !cliente) {
    return <Loader />;
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>
          {cliente.nome} {cliente.cognome}
        </Title>
        <Group>
          <Button variant="light" onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/schede`)}>
            Schede allenamento
          </Button>
          <Button variant="light" onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/piani`)}>
            Piani alimentari
          </Button>
          <Button variant="light" onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/acquisti`)}>
            Acquisti
          </Button>
        </Group>
      </Group>

      <Paper withBorder p="md" radius="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack>
            <Group grow>
              <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
              <TextInput label="Cognome" error={errors.cognome?.message} {...register('cognome')} />
            </Group>

            <Group grow>
              <TextInput label="Email" value={cliente.email} disabled description="Non modificabile da qui" />
              <Controller
                name="stato"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Stato"
                    data={[
                      { value: 'ATTIVO', label: 'Attivo' },
                      { value: 'SOSPESO', label: 'Sospeso' },
                      { value: 'CESSATO', label: 'Cessato' },
                    ]}
                    value={field.value}
                    onChange={(value) => field.onChange(value as StatoCliente)}
                    error={errors.stato?.message}
                  />
                )}
              />
            </Group>

            <Controller
              name="dataInizioCollaborazione"
              control={control}
              render={({ field }) => (
                <DateInput
                  label="Data inizio collaborazione"
                  value={field.value ?? null}
                  onChange={field.onChange}
                  clearable
                />
              )}
            />

            <Textarea label="Note admin" {...register('noteAdmin')} />

            <Divider label="Anagrafica fiscale" labelPosition="left" mt="md" />

            <Group grow>
              <TextInput label="Codice fiscale" {...register('codiceFiscale')} />
              <TextInput label="Partita IVA" {...register('partitaIva')} />
            </Group>

            <TextInput label="Indirizzo" {...register('indirizzo')} />

            <Group grow>
              <TextInput label="Citt\u00e0" {...register('citta')} />
              <TextInput label="CAP" {...register('cap')} />
              <TextInput label="Provincia" {...register('provincia')} />
            </Group>

            <Group grow>
              <TextInput label="PEC" {...register('pec')} />
              <TextInput label="Codice SDI" {...register('codiceSdi')} />
            </Group>

            <Group justify="flex-end" mt="lg">
              <Button type="submit" loading={updateCliente.isPending}>
                Salva modifiche
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}