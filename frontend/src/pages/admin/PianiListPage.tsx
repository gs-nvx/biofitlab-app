import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, Badge } from '@mantine/core';

import { usePianiByCliente } from '../../features/diete/piani.queries';
import type { StatoPiano } from '../../types/diete';

const PAGE_SIZE = 10;

const statoColor: Record<StatoPiano, string> = {
  ATTIVO: 'green',
  CONCLUSO: 'gray',
};

export function PianiListPage() {
  const { clienteId } = useParams<{ clienteId: string }>();
  const clienteIdNumber = Number(clienteId);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = usePianiByCliente(clienteIdNumber, { page, size: PAGE_SIZE });

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Piani alimentari</Title>
        <Button onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/piani/nuovo`)}>Nuovo piano</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento dei piani.</Alert>}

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
              {data.content.map((piano) => (
                <Table.Tr key={piano.id}>
                  <Table.Td>{piano.nome}</Table.Td>
                  <Table.Td>
                    {piano.dataInizio} — {piano.dataFine ?? 'in corso'}
                  </Table.Td>
                  <Table.Td>
                    <Badge color={statoColor[piano.stato]} variant="light">
                      {piano.stato}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button
                      variant="subtle"
                      size="xs"
                      onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/piani/${piano.id}/modifica`)}
                    >
                      Apri
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun piano presente per questo cliente.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}
    </Stack>
  );
}