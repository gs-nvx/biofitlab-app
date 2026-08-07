import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, Badge } from '@mantine/core';

import { useSchedeByCliente } from '../../features/allenamenti/schede.queries';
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

  const { data, isLoading, isError } = useSchedeByCliente(clienteIdNumber, { page, size: PAGE_SIZE });

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Schede allenamento</Title>
        <Button onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/schede/nuova`)}>Nuova scheda</Button>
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
                    <Button
                      variant="subtle"
                      size="xs"
                      onClick={() => navigate(`/admin/clienti/${clienteIdNumber}/schede/${scheda.id}/modifica`)}
                    >
                      Apri
                    </Button>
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
    </Stack>
  );
}