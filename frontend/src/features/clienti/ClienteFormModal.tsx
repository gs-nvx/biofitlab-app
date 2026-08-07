import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Stack, TextInput, PasswordInput, Textarea, Button, Group } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { useCreateCliente } from './clienti.queries';

const createClienteSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(6, 'Minimo 6 caratteri'),
  nome: z.string().min(1, 'Campo obbligatorio'),
  cognome: z.string().min(1, 'Campo obbligatorio'),
  dataInizioCollaborazione: z.string().nullable().optional(),
  noteAdmin: z.string().optional(),
});

type CreateClienteFormValues = z.infer<typeof createClienteSchema>;

interface ClienteFormModalProps {
  opened: boolean;
  onClose: () => void;
}

export function ClienteFormModal({ opened, onClose }: ClienteFormModalProps) {
  const createCliente = useCreateCliente();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateClienteFormValues>({
    resolver: zodResolver(createClienteSchema),
  });

  async function onSubmit(values: CreateClienteFormValues) {
    try {
      await createCliente.mutateAsync({
        email: values.email,
        password: values.password,
        nome: values.nome,
        cognome: values.cognome,
        dataInizioCollaborazione: values.dataInizioCollaborazione ?? undefined,
        noteAdmin: values.noteAdmin || undefined,
      });
      notifications.show({ color: 'green', message: 'Cliente creato con successo' });
      reset();
      onClose();
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella creazione del cliente' });
    }
  }

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Modal opened={opened} onClose={handleClose} title="Nuovo cliente" centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack>
          <TextInput label="Nome" error={errors.nome?.message} {...register('nome')} />
          <TextInput label="Cognome" error={errors.cognome?.message} {...register('cognome')} />
          <TextInput label="Email" error={errors.email?.message} {...register('email')} />
          <PasswordInput
            label="Password iniziale"
            description="Comunicata al cliente per il primo accesso"
            error={errors.password?.message}
            {...register('password')}
          />
          <Controller
            name="dataInizioCollaborazione"
            control={control}
            render={({ field }) => (
              <DateInput
                label="Data inizio collaborazione"
                value={field.value ?? null}
                onChange={field.onChange}
                error={errors.dataInizioCollaborazione?.message}
                clearable
              />
            )}
          />
          <Textarea label="Note admin" error={errors.noteAdmin?.message} {...register('noteAdmin')} />

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={handleClose}>
              Annulla
            </Button>
            <Button type="submit" loading={createCliente.isPending}>
              Crea cliente
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}