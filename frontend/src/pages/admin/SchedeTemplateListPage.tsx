import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack } from '@mantine/core';

import { useSchedeTemplate } from '../../features/allenamenti/schede.queries';
import { DuplicaVersoClienteModal } from '../../features/allenamenti/DuplicaVersoClienteModal';
import type { SchedaAllenamentoSummary } from '../../types/allenamenti';

const PAGE_SIZE = 10;

export function SchedeTemplateListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [duplicaTarget, setDuplicaTarget] = useState<SchedaAllenamentoSummary | null>(null);

  const { data, isLoading, isError } = useSchedeTemplate({ page, size: PAGE_SIZE });

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Template schede</Title>
        <Button onClick={() => navigate('/admin/allenamenti/template/nuova')}>Nuovo template</Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento dei template.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Nome</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((template) => (
                <Table.Tr key={template.id}>
                  <Table.Td>{template.nome}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Button
                        variant="subtle"
                        size="xs"
                        onClick={() => navigate(`/admin/allenamenti/template/${template.id}/modifica`)}
                      >
                        Apri
                      </Button>
                      <Button variant="subtle" size="xs" onClick={() => setDuplicaTarget(template)}>
                        Duplica verso cliente
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessun template presente.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}

      <DuplicaVersoClienteModal
        opened={duplicaTarget !== null}
        onClose={() => setDuplicaTarget(null)}
        templateId={duplicaTarget?.id ?? null}
        templateNome={duplicaTarget?.nome ?? ''}
      />
    </Stack>
  );
}