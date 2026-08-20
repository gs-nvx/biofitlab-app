import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Stack,
  Title,
  SimpleGrid,
  Paper,
  Group,
  Text,
  Table,
  Badge,
  Loader,
  Alert,
  NumberInput,
  Button,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';

import { useDashboard } from '../../features/gestionale/dashboard.queries';
import { KpiCard } from '../../features/gestionale/KpiCard';

function formatEuro(value: number): string {
  return `€ ${value.toFixed(2)}`;
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [dataDa, setDataDa] = useState<string | null>(null);
  const [dataA, setDataA] = useState<string | null>(null);
  const [giorniScadenza, setGiorniScadenza] = useState<number>(30);

  const { data, isLoading, isError } = useDashboard({
    dataDa: dataDa ?? undefined,
    dataA: dataA ?? undefined,
    giorniScadenza,
  });

  function handleResetPeriodo() {
    setDataDa(null);
    setDataA(null);
  }

  return (
    <Stack>
      <Title order={2}>Dashboard</Title>

      <Paper withBorder p="md" radius="md">
        <Group align="flex-end">
          <DateInput label="Fatturato da" value={dataDa} onChange={setDataDa} clearable w={160} />
          <DateInput label="Fatturato a" value={dataA} onChange={setDataA} clearable w={160} />
          <Button variant="subtle" onClick={handleResetPeriodo}>
            Azzera periodo
          </Button>
          <NumberInput
            label="Scadenze entro (giorni)"
            value={giorniScadenza}
            onChange={(value) => setGiorniScadenza(typeof value === 'number' ? value : 30)}
            min={1}
            w={180}
            ml="auto"
          />
        </Group>
      </Paper>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Errore nel caricamento della dashboard.</Alert>}

      {data && (
        <>
          <Title order={4}>Clienti</Title>
          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            <KpiCard label="Attivi" value={data.clientiAttivi.toString()} color="green" icon="●" />
            <KpiCard label="Sospesi" value={data.clientiSospesi.toString()} color="yellow" icon="●" />
            <KpiCard label="Cessati" value={data.clientiCessati.toString()} color="gray" icon="●" />
          </SimpleGrid>

          <Title order={4} mt="md">
            Fatturato
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 4 }}>
            <KpiCard label="Totale" value={formatEuro(data.fatturato.totale)} />
            <KpiCard label="Incassato" value={formatEuro(data.fatturato.incassato)} color="green" />
            <KpiCard label="Da incassare" value={formatEuro(data.fatturato.daIncassare)} color="orange" />
            <KpiCard label="N. fatture" value={data.fatturato.numeroFatture.toString()} />
          </SimpleGrid>

          <Title order={4} mt="md">
            Acquisti in scadenza
          </Title>
          {data.acquistiInScadenza.length === 0 ? (
            <Alert variant="light">Nessun acquisto in scadenza nel periodo selezionato.</Alert>
          ) : (
            <Table striped highlightOnHover withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Cliente</Table.Th>
                  <Table.Th>Pacchetto</Table.Th>
                  <Table.Th>Scadenza</Table.Th>
                  <Table.Th>Giorni rimanenti</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.acquistiInScadenza.map((acquisto) => (
                  <Table.Tr key={acquisto.acquistoId}>
                    <Table.Td>{acquisto.clienteNome}</Table.Td>
                    <Table.Td>{acquisto.pacchettoNome}</Table.Td>
                    <Table.Td>{acquisto.dataScadenza}</Table.Td>
                    <Table.Td>
                      <Badge color={acquisto.giorniRimanenti <= 7 ? 'red' : 'yellow'} variant="light">
                        {acquisto.giorniRimanenti} giorni
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text
                        size="sm"
                        c="blue"
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/admin/clienti/${acquisto.clienteId}/acquisti`)}
                      >
                        Vai al cliente
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </>
      )}
    </Stack>
  );
}