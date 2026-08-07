import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Table, Badge, Button, Group, Title, Pagination, Loader, Alert, Stack } from '@mantine/core';

import { useClientiList } from '../../features/clienti/clienti.queries';
import { ClienteFormModal } from '../../features/clienti/ClienteFormModal';
import type { StatoCliente } from '../../types/clienti';

const PAGE_SIZE = 20;

const statoColor: Record<StatoCliente, string> = {
  ATTIVO: 'green',
  SOSPESO: 'yellow',
  CESSATO: 'gray',
};

export function ClientiListPage() {
  const [page, setPage] = useState(0);
  const [modalOpened, setModalOpened] = useState(false);

  const { data, isLoading, isError } = useClientiList({ page, size: PAGE_SIZE });

  const navigate = useNavigate();

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Clienti</Title>
        <Button onClick={() => setModalOpened(true)}>Nuovo cliente</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento dei clienti.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Nome</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Stato</Table.Th>
                <Table.Th>Inizio collaborazione</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((cliente) => (
                <Table.Tr key={cliente.id}>
                  <Table.Td>
                    {cliente.nome} {cliente.cognome}
                  </Table.Td>
                  <Table.Td>{cliente.email}</Table.Td>
                  <Table.Td>
                    <Badge color={statoColor[cliente.stato]} variant="light">
                      {cliente.stato}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{cliente.dataInizioCollaborazione ?? '—'}</Table.Td>
                  <Table.Td>
                    <Button variant="subtle" size="xs" onClick={() => navigate(`/admin/clienti/${cliente.id}/schede`)}>
                      Schede
                    </Button>
                    <Button variant="subtle" size="xs" onClick={() => navigate(`/admin/clienti/${cliente.id}/piani`)}>
                      Piani
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun cliente presente.</Alert>}

          <Group justify="center" mt="md">
            <Pagination
              total={data.totalPages}
              value={page + 1}
              onChange={(newPage) => setPage(newPage - 1)}
            />
          </Group>
        </>
      )}

      <ClienteFormModal opened={modalOpened} onClose={() => setModalOpened(false)} />
    </Stack>
  );
}