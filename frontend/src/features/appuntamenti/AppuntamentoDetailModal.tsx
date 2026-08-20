import { Modal, Stack, Group, Text, Badge, Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import {
  useConfermaAppuntamento,
  useRifiutaAppuntamento,
  useAnnullaAppuntamento,
  useCompletaAppuntamento,
} from './appuntamenti.queries';
import type { AppuntamentoResponse, StatoAppuntamento } from '../../types/appuntamenti';

const statoColor: Record<StatoAppuntamento, string> = {
  RICHIESTO: 'yellow',
  CONFERMATO: 'blue',
  RIFIUTATO: 'red',
  ANNULLATO: 'gray',
  COMPLETATO: 'green',
};

interface AppuntamentoDetailModalProps {
  appuntamento: AppuntamentoResponse | null;
  onClose: () => void;
}

export function AppuntamentoDetailModal({ appuntamento, onClose }: AppuntamentoDetailModalProps) {
  const confermaAppuntamento = useConfermaAppuntamento();
  const rifiutaAppuntamento = useRifiutaAppuntamento();
  const annullaAppuntamento = useAnnullaAppuntamento();
  const completaAppuntamento = useCompletaAppuntamento();

  if (!appuntamento) return null;

  async function eseguiAzione(
    mutation: { mutateAsync: (id: number) => Promise<AppuntamentoResponse> },
    messaggio: string,
  ) {
    try {
      await mutation.mutateAsync(appuntamento!.id);
      notifications.show({ color: 'green', message: messaggio });
      onClose();
    } catch {
      notifications.show({ color: 'red', message: "Errore nell'operazione" });
    }
  }

  const inizio = new Date(appuntamento.dataOraInizio);
  const fine = new Date(appuntamento.dataOraFine);
  const orario = `${inizio.toLocaleDateString('it-IT')} \u2022 ${inizio.toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
  })}\u2013${fine.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`;

  return (
    <Modal
      opened={appuntamento !== null}
      onClose={onClose}
      title={appuntamento.tipo === 'BLOCCO' ? 'Blocco calendario' : 'Appuntamento'}
      centered
    >
      <Stack>
        <Text size="sm" c="dimmed">
          {orario}
        </Text>

        {appuntamento.tipo !== 'BLOCCO' && (
          <>
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Cliente
              </Text>
              <Text fw={500}>{appuntamento.clienteNome}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Tipo
              </Text>
              <Text>{appuntamento.tipo}</Text>
            </Group>
            {appuntamento.pacchettoNome && (
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  Pacchetto
                </Text>
                <Text>{appuntamento.pacchettoNome}</Text>
              </Group>
            )}
          </>
        )}

        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            Stato
          </Text>
          <Badge color={statoColor[appuntamento.stato]} variant="light">
            {appuntamento.stato}
          </Badge>
        </Group>

        {appuntamento.note && (
          <Stack gap={2}>
            <Text size="sm" c="dimmed">
              Note
            </Text>
            <Text size="sm">{appuntamento.note}</Text>
          </Stack>
        )}

        <Group justify="flex-end" mt="sm">
          {appuntamento.stato === 'RICHIESTO' && (
            <>
              <Button variant="light" color="green" onClick={() => eseguiAzione(confermaAppuntamento, 'Appuntamento confermato')}>
                Conferma
              </Button>
              <Button variant="light" color="red" onClick={() => eseguiAzione(rifiutaAppuntamento, 'Appuntamento rifiutato')}>
                Rifiuta
              </Button>
            </>
          )}
          {appuntamento.stato === 'CONFERMATO' && (
            <Button variant="light" color="green" onClick={() => eseguiAzione(completaAppuntamento, 'Appuntamento completato')}>
              Completa
            </Button>
          )}
          {(appuntamento.stato === 'RICHIESTO' || appuntamento.stato === 'CONFERMATO') && (
            <Button variant="light" color="gray" onClick={() => eseguiAzione(annullaAppuntamento, 'Appuntamento annullato')}>
              Annulla
            </Button>
          )}
        </Group>
      </Stack>
    </Modal>
  );
}