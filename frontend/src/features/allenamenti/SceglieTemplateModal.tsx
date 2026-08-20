import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Modal, Stack, Radio, Button, Group, Loader, Alert, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useSchedeTemplate, useDuplicaScheda } from './schede.queries';

interface SceglieTemplateModalProps {
  opened: boolean;
  onClose: () => void;
  clienteId: number;
}

export function SceglieTemplateModal({ opened, onClose, clienteId }: SceglieTemplateModalProps) {
  const { data, isLoading } = useSchedeTemplate({ page: 0, size: 50 });
  const duplicaScheda = useDuplicaScheda();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function handleConfirm() {
    if (!selectedId) return;
    try {
      const nuova = await duplicaScheda.mutateAsync({
        id: Number(selectedId),
        payload: { clienteId },
      });
      notifications.show({ color: 'green', message: 'Scheda creata da template' });
      onClose();
      navigate(`/admin/clienti/${clienteId}/schede/${nuova.id}/modifica`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella duplicazione' });
    }
  }

  return (
    <Modal opened={opened} onClose={onClose} title="Crea scheda da template" centered>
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
          <Button onClick={handleConfirm} disabled={!selectedId} loading={duplicaScheda.isPending}>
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