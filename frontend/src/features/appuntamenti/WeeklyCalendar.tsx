import { Paper, Text } from '@mantine/core';

import type { AppuntamentoResponse, DisponibilitaResponse } from '../../types/appuntamenti';
import { GIORNI_SETTIMANA, type GiornoSettimana } from '../../types/allenamenti';

const ROW_HEIGHT = 56;

const GIORNI_LABEL: Record<GiornoSettimana, string> = {
  LUNEDI: 'Lun',
  MARTEDI: 'Mar',
  MERCOLEDI: 'Mer',
  GIOVEDI: 'Gio',
  VENERDI: 'Ven',
  SABATO: 'Sab',
  DOMENICA: 'Dom',
};

const STATO_BG: Record<string, string> = {
  RICHIESTO: 'var(--mantine-color-yellow-3)',
  CONFERMATO: 'var(--mantine-color-blue-3)',
  RIFIUTATO: 'var(--mantine-color-red-2)',
  ANNULLATO: 'var(--mantine-color-gray-3)',
  COMPLETATO: 'var(--mantine-color-green-3)',
};

function parseOraToMinutes(ora: string): number {
  const [h, m] = ora.split(':').map(Number);
  return h * 60 + (m || 0);
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });
}

interface WeeklyCalendarProps {
  weekStart: Date;
  appuntamenti: AppuntamentoResponse[];
  disponibilita: DisponibilitaResponse[];
  onSelectAppuntamento: (appuntamento: AppuntamentoResponse) => void;
}

export function WeeklyCalendar({
  weekStart,
  appuntamenti,
  disponibilita,
  onSelectAppuntamento,
}: WeeklyCalendarProps) {
  const weekDates = getWeekDates(weekStart);

  let minMinutes = 8 * 60;
  let maxMinutes = 20 * 60;
  disponibilita.forEach((f) => {
    minMinutes = Math.min(minMinutes, parseOraToMinutes(f.oraInizio));
    maxMinutes = Math.max(maxMinutes, parseOraToMinutes(f.oraFine));
  });
  appuntamenti.forEach((a) => {
    const inizio = new Date(a.dataOraInizio);
    const fine = new Date(a.dataOraFine);
    minMinutes = Math.min(minMinutes, inizio.getHours() * 60 + inizio.getMinutes());
    maxMinutes = Math.max(maxMinutes, fine.getHours() * 60 + fine.getMinutes());
  });

  const startHour = Math.floor(minMinutes / 60);
  const endHour = Math.ceil(maxMinutes / 60);
  const totalHours = Math.max(endHour - startHour, 1);
  const gridHeight = totalHours * ROW_HEIGHT;
  const hourMarks = Array.from({ length: totalHours + 1 }, (_, i) => startHour + i);

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '56px repeat(7, 1fr)' }}>
        <div />
        {weekDates.map((date, i) => (
          <div
            key={i}
            style={{
              padding: '8px 4px',
              textAlign: 'center',
              borderLeft: '1px solid var(--mantine-color-gray-2)',
              borderBottom: '1px solid var(--mantine-color-gray-3)',
            }}
          >
            <Text size="xs" fw={700} tt="uppercase" c="dimmed">
              {GIORNI_LABEL[GIORNI_SETTIMANA[i]]}
            </Text>
            <Text size="sm" fw={600}>
              {date.getDate()}/{date.getMonth() + 1}
            </Text>
          </div>
        ))}

        <div style={{ position: 'relative', height: gridHeight }}>
          {hourMarks.map((hour) => (
            <Text
              key={hour}
              size="xs"
              c="dimmed"
              style={{ position: 'absolute', top: (hour - startHour) * ROW_HEIGHT - 7, right: 6 }}
            >
              {hour}:00
            </Text>
          ))}
        </div>

        {weekDates.map((date, dayIndex) => {
          const giorno = GIORNI_SETTIMANA[dayIndex];
          const dateStr = formatLocalDate(date);
          const fasceDelGiorno = disponibilita.filter((f) => f.giornoSettimana === giorno);
          const appuntamentiDelGiorno = appuntamenti.filter(
            (a) => formatLocalDate(new Date(a.dataOraInizio)) === dateStr,
          );

          return (
            <div
              key={dayIndex}
              style={{
                position: 'relative',
                height: gridHeight,
                borderLeft: '1px solid var(--mantine-color-gray-2)',
                backgroundImage: `repeating-linear-gradient(to bottom, var(--mantine-color-gray-1) 0, var(--mantine-color-gray-1) 1px, transparent 1px, transparent ${ROW_HEIGHT}px)`,
              }}
            >
              {fasceDelGiorno.map((fascia) => {
                const top = (parseOraToMinutes(fascia.oraInizio) / 60 - startHour) * ROW_HEIGHT;
                const height =
                  ((parseOraToMinutes(fascia.oraFine) - parseOraToMinutes(fascia.oraInizio)) / 60) * ROW_HEIGHT;
                return (
                  <div
                    key={fascia.id}
                    style={{
                      position: 'absolute',
                      top,
                      height,
                      left: 0,
                      right: 0,
                      backgroundColor: 'var(--mantine-color-teal-0)',
                    }}
                  />
                );
              })}

              {appuntamentiDelGiorno.map((appuntamento) => {
                const inizio = new Date(appuntamento.dataOraInizio);
                const fine = new Date(appuntamento.dataOraFine);
                const inizioMinuti = inizio.getHours() * 60 + inizio.getMinutes();
                const fineMinuti = fine.getHours() * 60 + fine.getMinutes();
                const top = (inizioMinuti / 60 - startHour) * ROW_HEIGHT;
                const height = Math.max(((fineMinuti - inizioMinuti) / 60) * ROW_HEIGHT, 20);
                const isBlocco = appuntamento.tipo === 'BLOCCO';

                return (
                  <div
                    key={appuntamento.id}
                    onClick={() => onSelectAppuntamento(appuntamento)}
                    style={{
                      position: 'absolute',
                      top,
                      height,
                      left: 4,
                      right: 4,
                      backgroundColor: isBlocco ? 'var(--mantine-color-gray-4)' : STATO_BG[appuntamento.stato],
                      border: isBlocco ? '1px dashed var(--mantine-color-gray-6)' : '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 4,
                      padding: '2px 4px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                  >
                    <Text size="xs" fw={600} lineClamp={1}>
                      {isBlocco ? 'Blocco' : appuntamento.clienteNome}
                    </Text>
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {String(inizio.getHours()).padStart(2, '0')}:{String(inizio.getMinutes()).padStart(2, '0')}
                    </Text>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </Paper>
  );
}