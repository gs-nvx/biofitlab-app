import { useState } from 'react';
import { Table, Button, Group, Title, Loader, Alert, Stack, ActionIcon, Badge } from '@mantine/core';

import { useCategorieList } from '../../features/diete/categorie.queries';
import { CategoriaFormModal } from '../../features/diete/CategoriaFormModal';
import type { CategoriaAlimentoResponse } from '../../types/diete';

export function CategorieAlimentoListPage() {
  const [modalOpened, setModalOpened] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState<CategoriaAlimentoResponse | null>(null);

  const { data, isLoading, isError } = useCategorieList();

  function handleCreate() {
    setEditingCategoria(null);
    setModalOpened(true);
  }

  function handleEdit(categoria: CategoriaAlimentoResponse) {
    setEditingCategoria(categoria);
    setModalOpened(true);
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Categorie alimento</Title>
        <Button onClick={handleCreate}>Nuova categoria</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento delle categorie.</Alert>}

      {data && (
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Nome</Table.Th>
              <Table.Th>Nutriente di riferimento</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.map((categoria) => (
              <Table.Tr key={categoria.id}>
                <Table.Td>{categoria.nome}</Table.Td>
                <Table.Td>
                  <Badge variant="light">{categoria.nutrienteRiferimento}</Badge>
                </Table.Td>
                <Table.Td>
                  <ActionIcon variant="subtle" onClick={() => handleEdit(categoria)}>
                    ✎
                  </ActionIcon>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <CategoriaFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        categoria={editingCategoria}
      />
    </Stack>
  );
}