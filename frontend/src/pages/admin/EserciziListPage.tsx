import { useState } from 'react';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, ActionIcon, Text, TextInput, Select } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

import { useEserciziList, useDeleteEsercizio, useGruppiMuscolari } from '../../features/allenamenti/esercizi.queries';
import { EsercizioFormModal } from '../../features/allenamenti/EsercizioFormModal';
import { EsercizioVideoButton } from '../../features/allenamenti/EsercizioVideoButton';
import type { EsercizioResponse, GruppoMuscolare } from '../../types/allenamenti';

const PAGE_SIZE = 20;

export function EserciziListPage() {
  const [page, setPage] = useState(0);
  const [nome, setNome] = useState('');
  const [attrezzatura, setAttrezzatura] = useState('');
  const [gruppoMuscolare, setGruppoMuscolare] = useState<GruppoMuscolare | null>(null);
  const [nomeDebounced] = useDebouncedValue(nome, 300);
  const [attrezzaturaDebounced] = useDebouncedValue(attrezzatura, 300);

  const [modalOpened, setModalOpened] = useState(false);
  const [editingEsercizio, setEditingEsercizio] = useState<EsercizioResponse | null>(null);

  const { data: gruppiMuscolari } = useGruppiMuscolari();
  const gruppoOptions = (gruppiMuscolari ?? []).map((g) => ({ value: g, label: g }));

  const { data, isLoading, isError } = useEserciziList({
    page,
    size: PAGE_SIZE,
    nome: nomeDebounced || undefined,
    attrezzatura: attrezzaturaDebounced || undefined,
    gruppoMuscolare: gruppoMuscolare ?? undefined,
  });

  const deleteEsercizio = useDeleteEsercizio();

  function handleCreate() {
    setEditingEsercizio(null);
    setModalOpened(true);
  }

  function handleEdit(esercizio: EsercizioResponse) {
    setEditingEsercizio(esercizio);
    setModalOpened(true);
  }

  function handleDelete(esercizio: EsercizioResponse) {
    modals.openConfirmModal({
      title: 'Elimina esercizio',
      children: <Text size="sm">Confermi l'eliminazione di "{esercizio.nome}"?</Text>,
      labels: { confirm: 'Elimina', cancel: 'Annulla' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteEsercizio.mutateAsync(esercizio.id);
          notifications.show({ color: 'green', message: 'Esercizio eliminato' });
        } catch {
          notifications.show({ color: 'red', message: "Errore nell'eliminazione" });
        }
      },
    });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Libreria esercizi</Title>
        <Button onClick={handleCreate}>Nuovo esercizio</Button>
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
          placeholder="Gruppo muscolare"
          data={gruppoOptions}
          value={gruppoMuscolare}
          onChange={(value) => {
            setGruppoMuscolare(value as GruppoMuscolare | null);
            setPage(0);
          }}
          clearable
          w={200}
        />
        <TextInput
          placeholder="Cerca per attrezzatura"
          value={attrezzatura}
          onChange={(e) => {
            setAttrezzatura(e.currentTarget.value);
            setPage(0);
          }}
        />
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento degli esercizi.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Nome</Table.Th>
                <Table.Th>Gruppo muscolare</Table.Th>
                <Table.Th>Attrezzatura</Table.Th>
                <Table.Th>Video</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((esercizio) => (
                <Table.Tr key={esercizio.id}>
                  <Table.Td>{esercizio.nome}</Table.Td>
                  <Table.Td>{esercizio.gruppoMuscolare ?? '—'}</Table.Td>
                  <Table.Td>{esercizio.attrezzaturaRichiesta ?? '—'}</Table.Td>
                  <Table.Td>
                    <EsercizioVideoButton esercizio={esercizio} />
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon variant="subtle" onClick={() => handleEdit(esercizio)}>
                        ✎
                      </ActionIcon>
                      <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(esercizio)}>
                        🗑
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun esercizio trovato.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}

      <EsercizioFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        esercizio={editingEsercizio}
      />
    </Stack>
  );
}