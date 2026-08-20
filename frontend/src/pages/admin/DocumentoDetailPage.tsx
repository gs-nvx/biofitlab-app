import { useParams } from 'react-router';
import { Stack, Title, Paper, Group, Text, Badge, Table, Loader, Divider, Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useDocumento, useUpdatePagamento } from '../../features/gestionale/documenti.queries';
import { DocumentoPdfButton } from '../../features/gestionale/DocumentoPdfButton';
import type { StatoPagamento } from '../../types/gestionale';

const statoColor: Record<StatoPagamento, string> = {
  PAGATA: 'green',
  NON_PAGATA: 'orange',
};

export function DocumentoDetailPage() {
  const { documentoId } = useParams<{ documentoId: string }>();
  const documentoIdNumber = Number(documentoId);

  const { data: documento, isLoading } = useDocumento(documentoIdNumber);
  const updatePagamento = useUpdatePagamento();

  async function handleTogglePagamento() {
    if (!documento) return;
    const nuovoStato: StatoPagamento = documento.statoPagamento === 'PAGATA' ? 'NON_PAGATA' : 'PAGATA';
    try {
      await updatePagamento.mutateAsync({ id: documento.id, statoPagamento: nuovoStato });
      notifications.show({ color: 'green', message: 'Stato pagamento aggiornato' });
    } catch {
      notifications.show({ color: 'red', message: 'Errore nell\'aggiornamento' });
    }
  }

  if (isLoading || !documento) {
    return <Loader />;
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Fattura {documento.numeroProgressivo}</Title>
        <Group>
          <DocumentoPdfButton documentoId={documento.id} numeroProgressivo={documento.numeroProgressivo} />
          <Button
            variant="light"
            color={documento.statoPagamento === 'PAGATA' ? 'orange' : 'green'}
            onClick={handleTogglePagamento}
            loading={updatePagamento.isPending}
          >
            Segna come {documento.statoPagamento === 'PAGATA' ? 'non pagata' : 'pagata'}
          </Button>
        </Group>
      </Group>

      <Paper withBorder p="md" radius="md">
        <Group justify="space-between" mb="md">
          <div>
            <Text size="sm" c="dimmed">
              Cliente
            </Text>
            <Text>{documento.clienteNome}</Text>
          </div>
          <div>
            <Text size="sm" c="dimmed">
              Data emissione
            </Text>
            <Text>{documento.dataEmissione}</Text>
          </div>
          <div>
            <Text size="sm" c="dimmed">
              Stato pagamento
            </Text>
            <Badge color={statoColor[documento.statoPagamento]} variant="light">
              {documento.statoPagamento}
            </Badge>
          </div>
        </Group>

        <Table striped withTableBorder mb="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Descrizione</Table.Th>
              <Table.Th>Importo</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {documento.righe.map((riga) => (
              <Table.Tr key={riga.id}>
                <Table.Td>{riga.descrizione ?? '—'}</Table.Td>
                <Table.Td>€ {riga.importo.toFixed(2)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        <Stack gap={4} maw={300} ml="auto">
          <Group justify="space-between">
            <Text size="sm">Imponibile</Text>
            <Text size="sm">€ {documento.imponibile.toFixed(2)}</Text>
          </Group>
          <Group justify="space-between">
            <Text size="sm">Cassa ENPAB</Text>
            <Text size="sm">€ {documento.cassaEnpab.toFixed(2)}</Text>
          </Group>
          <Group justify="space-between">
            <Text size="sm">IVA</Text>
            <Text size="sm">€ {documento.iva.toFixed(2)}</Text>
          </Group>
          <Group justify="space-between">
            <Text size="sm">Marca da bollo</Text>
            <Text size="sm">€ {documento.bollo.toFixed(2)}</Text>
          </Group>
          <Divider my={4} />
          <Group justify="space-between">
            <Text fw={700}>Totale</Text>
            <Text fw={700}>€ {documento.totale.toFixed(2)}</Text>
          </Group>
        </Stack>

        {documento.noteAdmin && (
          <>
            <Divider label="Note" labelPosition="left" mt="md" />
            <Text size="sm">{documento.noteAdmin}</Text>
          </>
        )}
      </Paper>
    </Stack>
  );
}