import { useState } from 'react';
import { useParams } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, Badge, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

import { useAcquistiByCliente, useSegnaIncontro, useAnnullaAcquisto } from '../../features/gestionale/acquisti.queries';
import { AcquistoFormModal } from '../../features/gestionale/AcquistoFormModal';
import type { AcquistoPacchettoResponse, StatoEffettivoAcquisto } from '../../types/gestionale';

const PAGE_SIZE = 10;

const statoColor: Record<StatoEffettivoAcquisto, string> = {
  ATTIVO: 'green',
  TERMINATO: 'gray',
  ANNULLATO: 'red',
};

export function AcquistiListPage() {
  const { clienteId } = useParams<{ clienteId: string }>();
  const clienteIdNumber = Number(clienteId);
  const [page, setPage] = useState(0);
  const [modalOpened, setModalOpened] = useState(false);

  const { data, isLoading, isError } = useAcquistiByCliente(clienteIdNumber, { page, size: PAGE_SIZE });
  const segnaIncontro = useSegnaIncontro();
  const annullaAcquisto = useAnnullaAcquisto();

  async function handleSegnaIncontro(acquisto: AcquistoPacchettoResponse) {
    try {
      await segnaIncontro.mutateAsync(acquisto.id);
      notifications.show({ color: 'green', message: 'Incontro registrato' });
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella registrazione' });
    }
  }

  function handleAnnulla(acquisto: AcquistoPacchettoResponse) {
    modals.openConfirmModal({
      title: 'Annulla acquisto',
      children: <Text size="sm">Confermi l'annullamento dell'acquisto di "{acquisto.pacchettoNome}"?</Text>,
      labels: { confirm: 'Annulla acquisto', cancel: 'Chiudi' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await annullaAcquisto.mutateAsync(acquisto.id);
          notifications.show({ color: 'green', message: 'Acquisto annullato' });
        } catch {
          notifications.show({ color: 'red', message: "Errore nell'annullamento" });
        }
      },
    });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Acquisti</Title>
        <Button onClick={() => setModalOpened(true)}>Nuovo acquisto</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento degli acquisti.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Pacchetto</Table.Th>
                <Table.Th>Data</Table.Th>
                <Table.Th>Prezzo</Table.Th>
                <Table.Th>Residuo</Table.Th>
                <Table.Th>Stato</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((acquisto) => (
                <Table.Tr key={acquisto.id}>
                  <Table.Td>{acquisto.pacchettoNome}</Table.Td>
                  <Table.Td>{acquisto.dataAcquisto}</Table.Td>
                  <Table.Td>€ {acquisto.prezzoPattuito.toFixed(2)}</Table.Td>
                  <Table.Td>
                    {acquisto.incontriResidui !== null
                      ? `${acquisto.incontriResidui} / ${acquisto.incontriTotali ?? '—'}`
                      : acquisto.dataScadenza
                        ? `fino al ${acquisto.dataScadenza}`
                        : '—'}
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statoColor[acquisto.statoEffettivo]} variant="light">
                      {acquisto.statoEffettivo}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {acquisto.incontriResidui !== null && acquisto.statoEffettivo === 'ATTIVO' && (
                        <Button
                          variant="subtle"
                          size="xs"
                          onClick={() => handleSegnaIncontro(acquisto)}
                          loading={segnaIncontro.isPending}
                        >
                          Segna incontro
                        </Button>
                      )}
                      {acquisto.statoEffettivo !== 'ANNULLATO' && (
                        <Button variant="subtle" size="xs" color="red" onClick={() => handleAnnulla(acquisto)}>
                          Annulla
                        </Button>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun acquisto presente per questo cliente.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}

      <AcquistoFormModal opened={modalOpened} onClose={() => setModalOpened(false)} clienteId={clienteIdNumber} />
    </Stack>
  );
}