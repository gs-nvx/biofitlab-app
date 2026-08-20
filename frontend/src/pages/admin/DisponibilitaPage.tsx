import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Stack, Title, Paper, Group, Select, Button, Table, ActionIcon, Loader, Alert, Text } from '@mantine/core';
import { TimeInput } from '@mantine/dates';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

import { useDisponibilitaList, useCreateDisponibilita, useDeleteDisponibilita } from '../../features/appuntamenti/disponibilita.queries';
import { GIORNI_SETTIMANA, type GiornoSettimana } from '../../types/allenamenti';
import type { DisponibilitaResponse } from '../../types/appuntamenti';

const disponibilitaSchema = z.object({
  giornoSettimana: z.enum([
    'LUNEDI',
    'MARTEDI',
    'MERCOLEDI',
    'GIOVEDI',
    'VENERDI',
    'SABATO',
    'DOMENICA',
  ]),
  oraInizio: z.string().min(1, 'Campo obbligatorio'),
  oraFine: z.string().min(1, 'Campo obbligatorio'),
});

type DisponibilitaFormValues = z.infer<typeof disponibilitaSchema>;

const giornoOptions = GIORNI_SETTIMANA.map((g) => ({ value: g, label: g }));

export function DisponibilitaPage() {
  const { data, isLoading, isError } = useDisponibilitaList();
  const createDisponibilita = useCreateDisponibilita();
  const deleteDisponibilita = useDeleteDisponibilita();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DisponibilitaFormValues>({
    resolver: zodResolver(disponibilitaSchema),
    defaultValues: { giornoSettimana: 'LUNEDI', oraInizio: '', oraFine: '' },
  });

  async function onSubmit(values: DisponibilitaFormValues) {
    try {
      await createDisponibilita.mutateAsync(values);
      notifications.show({ color: 'green', message: 'Fascia oraria aggiunta' });
      reset({ giornoSettimana: values.giornoSettimana, oraInizio: '', oraFine: '' });
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio' });
    }
  }

  function handleDelete(fascia: DisponibilitaResponse) {
    modals.openConfirmModal({
      title: 'Rimuovi fascia oraria',
      children: (
        <Text size="sm">
          Confermi la rimozione di {fascia.giornoSettimana} {fascia.oraInizio}–{fascia.oraFine}?
        </Text>
      ),
      labels: { confirm: 'Rimuovi', cancel: 'Annulla' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteDisponibilita.mutateAsync(fascia.id);
          notifications.show({ color: 'green', message: 'Fascia oraria rimossa' });
        } catch {
          notifications.show({ color: 'red', message: 'Errore nella rimozione' });
        }
      },
    });
  }

  const disponibilitaPerGiorno = GIORNI_SETTIMANA.map((giorno) => ({
    giorno,
    fasce: (data ?? []).filter((f) => f.giornoSettimana === giorno),
  }));

  return (
    <Stack>
      <Title order={2}>Disponibilita' settimanale</Title>

      <Paper withBorder p="md" radius="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Group align="flex-end">
            <Controller
              name="giornoSettimana"
              control={control}
              render={({ field }) => (
                <Select
                  label="Giorno"
                  data={giornoOptions}
                  value={field.value}
                  onChange={(value) => field.onChange(value as GiornoSettimana)}
                  w={160}
                />
              )}
            />
            <Controller
              name="oraInizio"
              control={control}
              render={({ field }) => (
                <TimeInput label="Ora inizio" value={field.value} onChange={field.onChange} error={errors.oraInizio?.message} />
              )}
            />
            <Controller
              name="oraFine"
              control={control}
              render={({ field }) => (
                <TimeInput label="Ora fine" value={field.value} onChange={field.onChange} error={errors.oraFine?.message} />
              )}
            />
            <Button type="submit" loading={createDisponibilita.isPending}>
              Aggiungi fascia
            </Button>
          </Group>
        </form>
      </Paper>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento della disponibilit\u00e0.</Alert>}

      {data && (
        <Stack>
          {disponibilitaPerGiorno.map(({ giorno, fasce }) => (
            <Paper key={giorno} withBorder p="md" radius="md">
              <Text fw={600} mb="xs">
                {giorno}
              </Text>
              {fasce.length === 0 ? (
                <Text size="sm" c="dimmed">
                  Nessuna fascia configurata
                </Text>
              ) : (
                <Table>
                  <Table.Tbody>
                    {fasce.map((fascia) => (
                      <Table.Tr key={fascia.id}>
                        <Table.Td>
                          {fascia.oraInizio} – {fascia.oraFine}
                        </Table.Td>
                        <Table.Td w={40}>
                          <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(fascia)}>
                            🗑
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              )}
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}