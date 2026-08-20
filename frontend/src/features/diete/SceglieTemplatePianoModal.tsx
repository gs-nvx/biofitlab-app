import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Modal, Stack, Radio, Button, Group, Loader, Alert, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { usePianiTemplate, useDuplicaPiano } from './piani.queries';

interface SceglieTemplatePianoModalProps {
  opened: boolean;
  onClose: () => void;
  clienteId: number;
}

export function SceglieTemplatePianoModal({ opened, onClose, clienteId }: SceglieTemplatePianoModalProps) {
  const { data, isLoading } = usePianiTemplate({ page: 0, size: 50 });
  const duplicaPiano = useDuplicaPiano();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function handleConfirm() {
    if (!selectedId) return;
    try {
      const nuovo = await duplicaPiano.mutateAsync({
        id: Number(selectedId),
        payload: { clienteId },
      });
      notifications.show({ color: 'green', message: 'Piano creato da template' });
      onClose();
      navigate(`/admin/clienti/${clienteId}/piani/${nuovo.id}/modifica`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella duplicazione' });
    }
  }

  return (
    <Modal opened={opened} onClose={onClose} title="Crea piano da template" centered>
      <Stack>
        {isLoading && <Loader />}
        {data && data.content.length === 0 && <Alert variant="light">Nessun template disponibile.</Alert>}
        {data && data.content.length > 0 && (
          <Radio.Group value={selectedId} onChange={setSelectedId}>
            <Stack gap="xs">
              {data.content.map((template) => (
                <Radio key={template.id} value={template.id.toString()} label={template.nome} />
              ))}
            </Stack>
          </Radio.Group>
        )}
        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onClose}>
            Annulla
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedId} loading={duplicaPiano.isPending}>
            Crea da template
          </Button>
        </Group>
        <Text size="xs" c="dimmed">
          Le date inizio/fine andranno impostate dopo la creazione.
        </Text>
      </Stack>
    </Modal>
  );
}