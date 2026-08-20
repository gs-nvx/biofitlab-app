import { useState } from 'react';
import {
  Table,
  Button,
  Group,
  Title,
  Pagination,
  Loader,
  Alert,
  Stack,
  Badge,
  Select,
  Text,
  SegmentedControl,
  ActionIcon,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import {
  useAppuntamentiList,
  useConfermaAppuntamento,
  useRifiutaAppuntamento,
  useAnnullaAppuntamento,
  useCompletaAppuntamento,
} from '../../features/appuntamenti/appuntamenti.queries';
import { useDisponibilitaList } from '../../features/appuntamenti/disponibilita.queries';
import { AppuntamentoFormModal } from '../../features/appuntamenti/AppuntamentoFormModal';
import { AppuntamentoDetailModal } from '../../features/appuntamenti/AppuntamentoDetailModal';
import { WeeklyCalendar } from '../../features/appuntamenti/WeeklyCalendar';
import { useClientiList } from '../../features/clienti/clienti.queries';
import { STATI_APPUNTAMENTO, type AppuntamentoResponse, type StatoAppuntamento } from '../../types/appuntamenti';

const PAGE_SIZE = 20;

const statoColor: Record<StatoAppuntamento, string> = {
  RICHIESTO: 'yellow',
  CONFERMATO: 'blue',
  RIFIUTATO: 'red',
  ANNULLATO: 'gray',
  COMPLETATO: 'green',
};

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultRange() {
  const oggi = new Date();
  const start = formatLocalDate(oggi);
  const fine = new Date(oggi);
  fine.setDate(fine.getDate() + 6);
  return { start, end: formatLocalDate(fine) };
}

export function AgendaListPage() {
  const [view, setView] = useState<'calendario' | 'lista'>('calendario');
  const [modalOpened, setModalOpened] = useState(false);

  // --- Vista calendario ---
  const [weekStart, setWeekStart] = useState<Date>(() => getMonday(new Date()));
  const [selectedAppuntamento, setSelectedAppuntamento] = useState<AppuntamentoResponse | null>(null);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const { data: calendarioData } = useAppuntamentiList({
    page: 0,
    size: 500,
    dataDa: `${formatLocalDate(weekStart)}T00:00:00`,
    dataA: `${formatLocalDate(weekEnd)}T23:59:59`,
  });
  const { data: disponibilita } = useDisponibilitaList();

  function handlePrevWeek() {
    const prev = new Date(weekStart);
    prev.setDate(prev.getDate() - 7);
    setWeekStart(prev);
  }

  function handleNextWeek() {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + 7);
    setWeekStart(next);
  }

  function handleOggi() {
    setWeekStart(getMonday(new Date()));
  }

  // --- Vista lista ---
  const defaultRange = getDefaultRange();
  const [dataDa, setDataDa] = useState<string | null>(defaultRange.start);
  const [dataA, setDataA] = useState<string | null>(defaultRange.end);
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [stato, setStato] = useState<StatoAppuntamento | null>(null);
  const [page, setPage] = useState(0);

  const { data: clientiPage } = useClientiList({ page: 0, size: 200 });
  const clienteOptions = (clientiPage?.content ?? []).map((c) => ({
    value: c.id.toString(),
    label: `${c.nome} ${c.cognome}`,
  }));

  const { data, isLoading, isError } = useAppuntamentiList({
    page,
    size: PAGE_SIZE,
    clienteId: clienteId ? Number(clienteId) : undefined,
    stato: stato ?? undefined,
    dataDa: `${dataDa}T00:00:00`,
    dataA: `${dataA}T23:59:59`,
  });

  const confermaAppuntamento = useConfermaAppuntamento();
  const rifiutaAppuntamento = useRifiutaAppuntamento();
  const annullaAppuntamento = useAnnullaAppuntamento();
  const completaAppuntamento = useCompletaAppuntamento();

  function resetPageAnd<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(0);
    };
  }

  async function handleAzione(
    mutation: { mutateAsync: (id: number) => Promise<AppuntamentoResponse> },
    id: number,
    messaggioSuccesso: string,
  ) {
    try {
      await mutation.mutateAsync(id);
      notifications.show({ color: 'green', message: messaggioSuccesso });
    } catch {
      notifications.show({ color: 'red', message: "Errore nell'operazione" });
    }
  }

  function formatOrario(dataOraInizio: string, dataOraFine: string): string {
    const inizio = new Date(dataOraInizio);
    const fine = new Date(dataOraFine);
    const dataStr = inizio.toLocaleDateString('it-IT');
    const oraInizio = inizio.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    const oraFine = fine.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    return `${dataStr} \u2022 ${oraInizio}\u2013${oraFine}`;
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Agenda</Title>
        <Group>
          <SegmentedControl
            value={view}
            onChange={(value) => setView(value as 'calendario' | 'lista')}
            data={[
              { label: 'Calendario', value: 'calendario' },
              { label: 'Lista', value: 'lista' },
            ]}
          />
          <Button onClick={() => setModalOpened(true)}>Nuovo appuntamento</Button>
        </Group>
      </Group>

      {view === 'calendario' && (
        <Stack>
          <Group>
            <ActionIcon variant="light" onClick={handlePrevWeek}>
              {'\u2039'}
            </ActionIcon>
            <Button variant="light" size="xs" onClick={handleOggi}>
              Oggi
            </Button>
            <ActionIcon variant="light" onClick={handleNextWeek}>
              {'\u203a'}
            </ActionIcon>
            <Text size="sm" c="dimmed">
              {formatLocalDate(weekStart)} — {formatLocalDate(weekEnd)}
            </Text>
          </Group>

          <WeeklyCalendar
            weekStart={weekStart}
            appuntamenti={calendarioData?.content ?? []}
            disponibilita={disponibilita ?? []}
            onSelectAppuntamento={setSelectedAppuntamento}
          />
        </Stack>
      )}

      {view === 'lista' && (
        <Stack>
          <Group>
            <DateInput label="Da" value={dataDa} onChange={resetPageAnd(setDataDa)} w={150} />
            <DateInput label="A" value={dataA} onChange={resetPageAnd(setDataA)} w={150} />
            <Select
              label="Cliente"
              placeholder="Tutti"
              data={clienteOptions}
              value={clienteId}
              onChange={resetPageAnd(setClienteId)}
              searchable
              clearable
              w={200}
            />
            <Select
              label="Stato"
              placeholder="Tutti"
              data={STATI_APPUNTAMENTO.map((s) => ({ value: s, label: s }))}
              value={stato}
              onChange={(value) => resetPageAnd(setStato)(value as StatoAppuntamento | null)}
              clearable
              w={160}
            />
          </Group>

          {isLoading && <Loader />}
          {isError && <Alert color="red">Errore nel caricamento dell'agenda.</Alert>}

          {data && (
            <>
              <Table striped highlightOnHover withTableBorder>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Quando</Table.Th>
                    <Table.Th>Cliente / Tipo</Table.Th>
                    <Table.Th>Pacchetto</Table.Th>
                    <Table.Th>Stato</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.content.map((appuntamento) => (
                    <Table.Tr
                      key={appuntamento.id}
                      style={
                        appuntamento.tipo === 'BLOCCO'
                          ? { backgroundColor: 'var(--mantine-color-gray-1)' }
                          : undefined
                      }
                    >
                      <Table.Td>{formatOrario(appuntamento.dataOraInizio, appuntamento.dataOraFine)}</Table.Td>
                      <Table.Td>
                        {appuntamento.tipo === 'BLOCCO' ? (
                          <Text fs="italic" c="dimmed">
                            {'\u{1F6AB}'} Blocco calendario
                          </Text>
                        ) : (
                          <>
                            <Text fw={500}>{appuntamento.clienteNome}</Text>
                            <Text size="xs" c="dimmed">
                              {appuntamento.tipo}
                            </Text>
                          </>
                        )}
                      </Table.Td>
                      <Table.Td>{appuntamento.pacchettoNome ?? '—'}</Table.Td>
                      <Table.Td>
                        <Badge color={statoColor[appuntamento.stato]} variant="light">
                          {appuntamento.stato}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          {appuntamento.stato === 'RICHIESTO' && (
                            <>
                              <Button
                                variant="subtle"
                                size="xs"
                                color="green"
                                onClick={() => handleAzione(confermaAppuntamento, appuntamento.id, 'Appuntamento confermato')}
                              >
                                Conferma
                              </Button>
                              <Button
                                variant="subtle"
                                size="xs"
                                color="red"
                                onClick={() => handleAzione(rifiutaAppuntamento, appuntamento.id, 'Appuntamento rifiutato')}
                              >
                                Rifiuta
                              </Button>
                            </>
                          )}
                          {appuntamento.stato === 'CONFERMATO' && (
                            <Button
                              variant="subtle"
                              size="xs"
                              color="green"
                              onClick={() => handleAzione(completaAppuntamento, appuntamento.id, 'Appuntamento completato')}
                            >
                              Completa
                            </Button>
                          )}
                          {(appuntamento.stato === 'RICHIESTO' || appuntamento.stato === 'CONFERMATO') && (
                            <Button
                              variant="subtle"
                              size="xs"
                              color="gray"
                              onClick={() => handleAzione(annullaAppuntamento, appuntamento.id, 'Appuntamento annullato')}
                            >
                              Annulla
                            </Button>
                          )}
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              {data.content.length === 0 && <Alert variant="light">Nessun appuntamento nel periodo selezionato.</Alert>}

              <Group justify="center" mt="md">
                <Pagination total={data.totalPages} value={page + 1} onChange={(newPage) => setPage(newPage - 1)} />
              </Group>
            </>
          )}
        </Stack>
      )}

      <AppuntamentoFormModal opened={modalOpened} onClose={() => setModalOpened(false)} />
      <AppuntamentoDetailModal appuntamento={selectedAppuntamento} onClose={() => setSelectedAppuntamento(null)} />
    </Stack>
  );
}