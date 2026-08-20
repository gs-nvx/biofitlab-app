import { useState } from 'react';
import { Table, Button, Group, Title, Loader, Alert, Stack, ActionIcon, Badge, Text } from '@mantine/core';

import { usePacchettiList } from '../../features/gestionale/pacchetti.queries';
import { PacchettoFormModal } from '../../features/gestionale/PacchettoFormModal';
import type { PacchettoResponse } from '../../types/gestionale';

export function PacchettiListPage() {
  const [modalOpened, setModalOpened] = useState(false);
  const [editingPacchetto, setEditingPacchetto] = useState<PacchettoResponse | null>(null);

  const { data, isLoading, isError } = usePacchettiList();

  function handleCreate() {
    setEditingPacchetto(null);
    setModalOpened(true);
  }

  function handleEdit(pacchetto: PacchettoResponse) {
    setEditingPacchetto(pacchetto);
    setModalOpened(true);
  }

  function formatDettaglioConsumo(pacchetto: PacchettoResponse): string {
    if (pacchetto.tipoConsumo === 'A_INCONTRI') return `${pacchetto.numeroIncontriInclusi} incontri`;
    if (pacchetto.tipoConsumo === 'A_DURATA') return `${pacchetto.durataMesi} mesi`;
    return 'Incontro singolo';
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Catalogo pacchetti</Title>
        <Button onClick={handleCreate}>Nuovo pacchetto</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento dei pacchetti.</Alert>}

      {data && (
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Nome</Table.Th>
              <Table.Th>Tipo</Table.Th>
              <Table.Th>Dettaglio</Table.Th>
              <Table.Th>Prezzo listino</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.map((pacchetto) => (
              <Table.Tr key={pacchetto.id}>
                <Table.Td>
                  <Text fw={500}>{pacchetto.nome}</Text>
                  {pacchetto.descrizione && (
                    <Text size="xs" c="dimmed">
                      {pacchetto.descrizione}
                    </Text>
                  )}
                </Table.Td>
                <Table.Td>
                  <Badge variant="light">{pacchetto.tipoConsumo}</Badge>
                </Table.Td>
                <Table.Td>{formatDettaglioConsumo(pacchetto)}</Table.Td>
                <Table.Td>€ {pacchetto.prezzoListino.toFixed(2)}</Table.Td>
                <Table.Td>
                  <ActionIcon variant="subtle" onClick={() => handleEdit(pacchetto)}>
                    🖉
                  </ActionIcon>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <PacchettoFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        pacchetto={editingPacchetto}
      />
    </Stack>
  );
}