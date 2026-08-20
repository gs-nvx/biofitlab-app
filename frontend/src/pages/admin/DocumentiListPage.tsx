import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Table, Button, Group, Title, Pagination, Loader, Alert, Stack, Badge, Select, TextInput } from '@mantine/core';
import { DateInput } from '@mantine/dates';

import { useDocumentiList } from '../../features/gestionale/documenti.queries';
import { useClientiList } from '../../features/clienti/clienti.queries';
import { DocumentoPdfButton } from '../../features/gestionale/DocumentoPdfButton';
import type { StatoPagamento } from '../../types/gestionale';

const PAGE_SIZE = 20;

const statoColor: Record<StatoPagamento, string> = {
  PAGATA: 'green',
  NON_PAGATA: 'orange',
};

export function DocumentiListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [statoPagamento, setStatoPagamento] = useState<StatoPagamento | null>(null);
  const [anno, setAnno] = useState('');
  const [dataDa, setDataDa] = useState<string | null>(null);
  const [dataA, setDataA] = useState<string | null>(null);

  const { data: clientiPage } = useClientiList({ page: 0, size: 200 });
  const clienteOptions = (clientiPage?.content ?? []).map((c) => ({
    value: c.id.toString(),
    label: `${c.nome} ${c.cognome}`,
  }));

  const { data, isLoading, isError } = useDocumentiList({
    page,
    size: PAGE_SIZE,
    clienteId: clienteId ? Number(clienteId) : undefined,
    statoPagamento: statoPagamento ?? undefined,
    anno: anno ? Number(anno) : undefined,
    dataDa: dataDa ?? undefined,
    dataA: dataA ?? undefined,
  });

  function resetPageAnd<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(0);
    };
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Fatture</Title>
        <Button onClick={() => navigate('/admin/gestionale/fatture/nuova')}>Nuova fattura</Button>
      </Group>

      <Group>
        <Select
          placeholder="Cliente"
          data={clienteOptions}
          value={clienteId}
          onChange={resetPageAnd(setClienteId)}
          searchable
          clearable
          w={200}
        />
        <Select
          placeholder="Stato pagamento"
          data={[
            { value: 'PAGATA', label: 'Pagata' },
            { value: 'NON_PAGATA', label: 'Non pagata' },
          ]}
          value={statoPagamento}
          onChange={(value) => resetPageAnd(setStatoPagamento)(value as StatoPagamento | null)}
          clearable
          w={160}
        />
        <TextInput
          placeholder="Anno"
          value={anno}
          onChange={(e) => resetPageAnd(setAnno)(e.currentTarget.value)}
          w={100}
        />
        <DateInput placeholder="Da" value={dataDa} onChange={resetPageAnd(setDataDa)} clearable w={140} />
        <DateInput placeholder="A" value={dataA} onChange={resetPageAnd(setDataA)} clearable w={140} />
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento delle fatture.</Alert>}

      {data && (
        <>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Numero</Table.Th>
                <Table.Th>Cliente</Table.Th>
                <Table.Th>Data emissione</Table.Th>
                <Table.Th>Totale</Table.Th>
                <Table.Th>Stato</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.content.map((documento) => (
                <Table.Tr key={documento.id}>
                  <Table.Td>{documento.numeroProgressivo}</Table.Td>
                  <Table.Td>{documento.clienteNome}</Table.Td>
                  <Table.Td>{documento.dataEmissione}</Table.Td>
                  <Table.Td>€ {documento.totale.toFixed(2)}</Table.Td>
                  <Table.Td>
                    <Badge color={statoColor[documento.statoPagamento]} variant="light">
                      {documento.statoPagamento}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Button variant="subtle" size="xs" onClick={() => navigate(`/admin/gestionale/fatture/${documento.id}`)}>
                        Apri
                      </Button>
                      <DocumentoPdfButton documentoId={documento.id} numeroProgressivo={documento.numeroProgressivo} />
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {data.content.length === 0 && <Alert variant="light">Nessuna fattura trovata.</Alert>}

          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
          </Group>
        </>
      )}
    </Stack>
  );
}