import { useState } from 'react';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, ActionIcon, Text, TextInput, Select } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

import { useAlimentiList, useDeleteAlimento } from '../../features/diete/alimenti.queries';
import { useCategorieList } from '../../features/diete/categorie.queries';
import { AlimentoFormModal } from '../../features/diete/AlimentoFormModal';
import type { AlimentoResponse } from '../../types/diete';

const PAGE_SIZE = 20;

export function AlimentiListPage() {
  const [page, setPage] = useState(0);
  const [nome, setNome] = useState('');
  const [categoriaId, setCategoriaId] = useState<string | null>(null);
  const [nomeDebounced] = useDebouncedValue(nome, 300);

  const [modalOpened, setModalOpened] = useState(false);
  const [editingAlimento, setEditingAlimento] = useState<AlimentoResponse | null>(null);

  const { data: categorie } = useCategorieList();
  const categoriaOptions = (categorie ?? []).map((c) => ({ value: c.id.toString(), label: c.nome }));

  const { data, isLoading, isError } = useAlimentiList({
    page,
    size: PAGE_SIZE,
    nome: nomeDebounced || undefined,
    categoriaId: categoriaId ? Number(categoriaId) : undefined,
  });
  const deleteAlimento = useDeleteAlimento();

  function handleCreate() {
    setEditingAlimento(null);
    setModalOpened(true);
  }

  function handleEdit(alimento: AlimentoResponse) {
    setEditingAlimento(alimento);
    setModalOpened(true);
  }

  function handleDelete(alimento: AlimentoResponse) {
    modals.openConfirmModal({
      title: 'Elimina alimento',
      children: <Text size="sm">Confermi l'eliminazione di "{alimento.nome}"?</Text>,
      labels: { confirm: 'Elimina', cancel: 'Annulla' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteAlimento.mutateAsync(alimento.id);
          notifications.show({ color: 'green', message: 'Alimento eliminato' });
        } catch {
          notifications.show({ color: 'red', message: "Errore nell'eliminazione" });
        }
      },
    });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Alimenti</Title>
        <Button onClick={handleCreate}>Nuovo alimento</Button>
      </Group>

      <Group>
        <TextInput
          placeholder="Cerca per nome"
          value={nome}
          onChange={(e) => {
            setNome(e.currentTarget.value);
            setPage(0);
          }}
        />
        <Select
          placeholder="Categoria"
          data={categoriaOptions}
          value={categoriaId}
          onChange={(value) => {
            setCategoriaId(value);
            setPage(0);
          }}
          clearable
          w={220}
        />
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento degli alimenti.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Nome</Table.Th>
                <Table.Th>Categoria</Table.Th>
                <Table.Th>Kcal/100g</Table.Th>
                <Table.Th>P/C/L (100g)</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((alimento) => (
                <Table.Tr key={alimento.id}>
                  <Table.Td>{alimento.nome}</Table.Td>
                  <Table.Td>{alimento.categoriaNome}</Table.Td>
                  <Table.Td>{alimento.kcal100g}</Table.Td>
                  <Table.Td>
                    {alimento.proteine100g} / {alimento.carboidrati100g} / {alimento.lipidi100g}
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon variant="subtle" onClick={() => handleEdit(alimento)}>
                        ✎
                      </ActionIcon>
                      <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(alimento)}>
                        🗑
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun alimento trovato.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}

      <AlimentoFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        alimento={editingAlimento}
      />
    </Stack>
  );
}