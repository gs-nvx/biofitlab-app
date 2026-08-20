import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, Badge } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useSchedeByCliente, useDuplicaScheda } from '../../features/allenamenti/schede.queries';
import { SceglieTemplateModal } from '../../features/allenamenti/SceglieTemplateModal';
import type { StatoScheda } from '../../types/allenamenti';

const PAGE_SIZE = 10;

const statoColor: Record<StatoScheda, string> = {
  ATTIVA: 'green',
  CONCLUSA: 'gray',
};

export function SchedeListPage() {
  const { clienteId } = useParams<{ clienteId: string }>();
  const clienteIdNumber = Number(clienteId);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [templateModalOpened, setTemplateModalOpened] = useState(false);

  const { data, isLoading, isError } = useSchedeByCliente(clienteIdNumber, { page, size: PAGE_SIZE });
  const duplicaScheda = useDuplicaScheda();

  async function handleDuplica(schedaId: number) {
    try {
      const nuova = await duplicaScheda.mutateAsync({ id: schedaId, payload: {} });
      notifications.show({ color: 'green', message: 'Scheda duplicata' });
      navigate(`/admin/clienti/${clienteIdNumber}/schede/${nuova.id}/modifica`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella duplicazione' });
    }
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Schede allenamento</Title>
        <Group>
          <Button variant="light" onClick={() => setTemplateModalOpened(true)}>
            Da template
          </Button>
          <Button onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/schede/nuova`)}>Nuova scheda</Button>
        </Group>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento delle schede.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Nome</Table.Th>
                <Table.Th>Periodo</Table.Th>
                <Table.Th>Stato</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((scheda) => (
                <Table.Tr key={scheda.id}>
                  <Table.Td>{scheda.nome}</Table.Td>
                  <Table.Td>
                    {scheda.dataInizio} — {scheda.dataFine ?? 'in corso'}
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statoColor[scheda.stato]} variant="light">
                      {scheda.stato}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Button
                        variant="subtle"
                        size="xs"
                        onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/schede/${scheda.id}/modifica`)}
                      >
                        Apri
                      </Button>
                      <Button variant="subtle" size="xs" onClick={() => handleDuplica(scheda.id)}>
                        Duplica
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessuna scheda presente per questo cliente.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}

      <SceglieTemplateModal
        opened={templateModalOpened}
        onClose={() => setTemplateModalOpened(false)}
        clienteId={clienteIdNumber}
      />
    </Stack>
  );
}