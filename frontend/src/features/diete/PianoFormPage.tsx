import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, Title, Group, TextInput, Textarea, Select, Button, Loader, Alert } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { GiornoPianoCard } from './GiornoPianoCard';
import { pianoFormSchema, type PianoFormValues } from './pianoForm.schema';
import { usePiano, useCreatePiano, useUpdatePiano } from './piani.queries';
import { useAlimentiList } from './alimenti.queries';
import type { PianoAlimentareRequest, StatoPiano } from '../../types/diete';

export function PianoFormPage() {
  const { clienteId, pianoId } = useParams<{ clienteId?: string; pianoId?: string }>();
  const navigate = useNavigate();
  const clienteIdNumber = clienteId ? Number(clienteId) : undefined;
  const pianoIdNumber = pianoId ? Number(pianoId) : undefined;
  const isEditing = pianoIdNumber !== undefined;
  const isTemplateMode = clienteIdNumber === undefined;

  const { data: pianoEsistente, isLoading: isLoadingPiano } = usePiano(pianoIdNumber);
  const { data: alimentiPage } = useAlimentiList({ page: 0, size: 200 });
  const createPiano = useCreatePiano();
  const updatePiano = useUpdatePiano();

  const alimentoOptions = (alimentiPage?.content ?? []).map((a) => ({
    value: a.id.toString(),
    label: a.nome,
  }));

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PianoFormValues>({
    resolver: zodResolver(pianoFormSchema),
    defaultValues: {
      nome: '',
      dataInizio: '',
      dataFine: null,
      noteGenerali: '',
      stato: 'ATTIVO',
      giorni: [],
    },
  });

  const {
    fields: giorniFields,
    append: appendGiorno,
    remove: removeGiorno,
  } = useFieldArray({ control, name: 'giorni' });

  useEffect(() => {
    if (isEditing && pianoEsistente) {
      reset({
        nome: pianoEsistente.nome,
        dataInizio: pianoEsistente.dataInizio,
        dataFine: pianoEsistente.dataFine,
        noteGenerali: pianoEsistente.noteGenerali ?? '',
        stato: pianoEsistente.stato,
        giorni: pianoEsistente.giorni.map((g) => ({
          giornoSettimana: g.giornoSettimana,
          noteGiorno: g.noteGiorno ?? '',
          pasti: g.pasti.map((p) => ({
            tipoPasto: p.tipoPasto,
            alimenti: p.alimenti.map((a) => ({
              alimentoId: a.alimentoId.toString(),
              quantita: a.quantita,
            })),
          })),
        })),
      });
    }
  }, [isEditing, pianoEsistente, reset]);

  function handleAddGiorno() {
    appendGiorno({ giornoSettimana: 'LUNEDI', noteGiorno: '', pasti: [] });
  }

  async function onSubmit(values: PianoFormValues) {
    const payload: PianoAlimentareRequest = {
      clienteId: isTemplateMode ? null : (clienteIdNumber as number),
      template: isTemplateMode,
      nome: values.nome,
      dataInizio: values.dataInizio,
      dataFine: values.dataFine ?? null,
      noteGenerali: values.noteGenerali || undefined,
      stato: values.stato,
      giorni: values.giorni.map((g) => ({
        giornoSettimana: g.giornoSettimana,
        noteGiorno: g.noteGiorno || undefined,
        pasti: g.pasti.map((p, pastoIndex) => ({
          tipoPasto: p.tipoPasto,
          ordine: pastoIndex + 1,
          alimenti: p.alimenti.map((a) => ({
            alimentoId: Number(a.alimentoId),
            quantita: a.quantita,
          })),
        })),
      })),
    };

    try {
      if (isEditing && pianoIdNumber !== undefined) {
        await updatePiano.mutateAsync({ id: pianoIdNumber, payload });
        notifications.show({ color: 'green', message: 'Piano aggiornato' });
      } else {
        await createPiano.mutateAsync(payload);
        notifications.show({ color: 'green', message: 'Piano creato' });
      }
      navigate(isTemplateMode ? '/admin/diete/template' : `/admin/clienti/${clienteIdNumber}/piani`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio del piano' });
    }
  }

  if (isEditing && isLoadingPiano) {
    return <Loader />;
  }

  const isPending = createPiano.isPending || updatePiano.isPending;

  return (
    <Stack>
      <Title order={2}>
        {isTemplateMode
          ? isEditing
            ? 'Modifica template'
            : 'Nuovo template'
          : isEditing
            ? 'Modifica piano'
            : 'Nuovo piano'}
      </Title>

      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          console.error('Validazione fallita:', formErrors);
        })}
      >
        <Stack>
          <Group grow>
            <TextInput label="Nome piano" error={errors.nome?.message} {...register('nome')} />
            <Controller
              name="stato"
              control={control}
              render={({ field }) => (
                <Select
                  label="Stato"
                  data={[
                    { value: 'ATTIVO', label: 'Attivo' },
                    { value: 'CONCLUSO', label: 'Concluso' },
                  ]}
                  value={field.value}
                  onChange={(value) => field.onChange(value as StatoPiano)}
                  error={errors.stato?.message}
                />
              )}
            />
          </Group>

          <Group grow>
            <Controller
              name="dataInizio"
              control={control}
              render={({ field }) => (
                <DateInput
                  label="Data inizio"
                  value={field.value || null}
                  onChange={field.onChange}
                  error={errors.dataInizio?.message}
                />
              )}
            />
            <Controller
              name="dataFine"
              control={control}
              render={({ field }) => (
                <DateInput
                  label="Data fine"
                  value={field.value ?? null}
                  onChange={field.onChange}
                  clearable
                  error={errors.dataFine?.message}
                />
              )}
            />
          </Group>

          <Textarea label="Note generali" {...register('noteGenerali')} />

          <Title order={4} mt="md">
            Giorni del piano
          </Title>

          {errors.giorni?.message && <Alert color="red">{errors.giorni.message}</Alert>}

          <Stack>
            {giorniFields.map((field, giornoIndex) => (
              <GiornoPianoCard
                key={field.id}
                control={control}
                register={register}
                errors={errors}
                giornoIndex={giornoIndex}
                alimentoOptions={alimentoOptions}
                onRemoveGiorno={() => removeGiorno(giornoIndex)}
              />
            ))}
          </Stack>

          <Button variant="light" onClick={handleAddGiorno} style={{ alignSelf: 'flex-start' }}>
            + Aggiungi giorno
          </Button>

          <Group justify="flex-end" mt="lg">
            <Button variant="default" onClick={() => navigate(-1)}>
              Annulla
            </Button>
            <Button type="submit" loading={isPending}>
              {isEditing ? 'Salva modifiche' : isTemplateMode ? 'Crea template' : 'Crea piano'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}