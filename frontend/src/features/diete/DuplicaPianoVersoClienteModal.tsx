import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { Modal, Stack, Select, TextInput, Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { useClientiList } from '../clienti/clienti.queries';
import { useDuplicaPiano } from './piani.queries';

interface DuplicaPianoVersoClienteModalProps {
  opened: boolean;
  onClose: () => void;
  templateId: number | null;
  templateNome: string;
}

interface FormValues {
  nome: string;
}

export function DuplicaPianoVersoClienteModal({
  opened,
  onClose,
  templateId,
  templateNome,
}: DuplicaPianoVersoClienteModalProps) {
  const { data: clientiPage } = useClientiList({ page: 0, size: 100 });
  const duplicaPiano = useDuplicaPiano();
  const navigate = useNavigate();
  const [clienteId, setClienteId] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { nome: '' },
  });

  const clienteOptions = (clientiPage?.content ?? []).map((c) => ({
    value: c.id.toString(),
    label: `${c.nome} ${c.cognome}`,
  }));

  function handleClose() {
    reset();
    setClienteId(null);
    onClose();
  }

  async function onSubmit(values: FormValues) {
    if (!templateId || !clienteId) return;
    try {
      const nuovo = await duplicaPiano.mutateAsync({
        id: templateId,
        payload: { clienteId: Number(clienteId), nome: values.nome || undefined },
      });
      notifications.show({ color: 'green', message: 'Piano creato per il cliente' });
      handleClose();
      navigate(`/admin/clienti/${clienteId}/piani/${nuovo.id}/modifica`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella duplicazione' });
    }
  }

  return (
    <Modal opened={opened} onClose={handleClose} title={`Duplica "${templateNome}" verso cliente`} centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <Select
            label="Cliente"
            placeholder="Seleziona"
            data={clienteOptions}
            searchable
            value={clienteId}
            onChange={setClienteId}
          />
          <TextInput label="Nome piano (opzionale)" placeholder={`${templateNome} (copia)`} {...register('nome')} />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={handleClose}>
              Annulla
            </Button>
            <Button type="submit" disabled={!clienteId} loading={duplicaPiano.isPending}>
              Duplica
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}