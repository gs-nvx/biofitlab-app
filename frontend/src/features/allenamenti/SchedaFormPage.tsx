import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, Title, Group, TextInput, Textarea, Select, Button, Loader, Alert } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { GiornoCard } from './GiornoCard';
import { schedaFormSchema, type SchedaFormValues } from './schedaForm.schema';
import { useScheda, useCreateScheda, useUpdateScheda } from './schede.queries';
import { useEserciziList } from './esercizi.queries';
import type { SchedaAllenamentoRequest, StatoScheda } from '../../types/allenamenti';

export function SchedaFormPage() {
  const { clienteId, schedaId } = useParams<{ clienteId?: string; schedaId?: string }>();
  const navigate = useNavigate();
  const clienteIdNumber = clienteId ? Number(clienteId) : undefined;
  const schedaIdNumber = schedaId ? Number(schedaId) : undefined;
  const isEditing = schedaIdNumber !== undefined;
  const isTemplateMode = clienteIdNumber === undefined;

  const { data: schedaEsistente, isLoading: isLoadingScheda } = useScheda(schedaIdNumber);
  const { data: eserciziPage } = useEserciziList({ page: 0, size: 100 });
  const createScheda = useCreateScheda();
  const updateScheda = useUpdateScheda();

  const esercizioOptions = (eserciziPage?.content ?? []).map((e) => ({
    value: e.id.toString(),
    label: e.nome,
  }));

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SchedaFormValues>({
    resolver: zodResolver(schedaFormSchema),
    defaultValues: {
      nome: '',
      dataInizio: '',
      dataFine: null,
      noteGenerali: '',
      stato: 'ATTIVA',
      giorni: [],
    },
  });

  const {
    fields: giorniFields,
    append: appendGiorno,
    remove: removeGiorno,
  } = useFieldArray({ control, name: 'giorni' });

  useEffect(() => {
    if (isEditing && schedaEsistente) {
      reset({
        nome: schedaEsistente.nome,
        dataInizio: schedaEsistente.dataInizio,
        dataFine: schedaEsistente.dataFine,
        noteGenerali: schedaEsistente.noteGenerali ?? '',
        stato: schedaEsistente.stato,
        giorni: schedaEsistente.giorni.map((g) => ({
          nomeGiorno: g.nomeGiorno,
          giornoSettimana: g.giornoSettimana,
          esercizi: g.esercizi.map((e) => ({
            esercizioId: e.esercizioId.toString(),
            serie: e.serie ?? 1,
            ripetizioni: e.ripetizioni ?? 1,
            caricoKg: e.caricoKg,
            tempoRiposoSecondi: e.tempoRiposoSecondi,
            noteAdmin: e.noteAdmin ?? '',
            progressioneAutomatica: e.progressioneAutomatica ?? false,
            incrementoKg: e.incrementoKg,
          })),
        })),
      });
    }
  }, [isEditing, schedaEsistente, reset]);

  function handleAddGiorno() {
    appendGiorno({ nomeGiorno: '', giornoSettimana: 'LUNEDI', esercizi: [] });
  }

  async function onSubmit(values: SchedaFormValues) {
    const payload: SchedaAllenamentoRequest = {
      clienteId: isTemplateMode ? null : (clienteIdNumber as number),
      template: isTemplateMode,
      nome: values.nome,
      dataInizio: values.dataInizio,
      dataFine: values.dataFine ?? null,
      noteGenerali: values.noteGenerali || undefined,
      stato: values.stato,
      giorni: values.giorni.map((g) => ({
        nomeGiorno: g.nomeGiorno,
        giornoSettimana: g.giornoSettimana,
        esercizi: g.esercizi.map((e, index) => ({
          esercizioId: Number(e.esercizioId),
          ordine: index + 1,
          serie: e.serie,
          ripetizioni: e.ripetizioni,
          caricoKg: e.caricoKg,
          tempoRiposoSecondi: e.tempoRiposoSecondi,
          noteAdmin: e.noteAdmin || undefined,
          progressioneAutomatica: e.progressioneAutomatica,
          incrementoKg: e.incrementoKg,
        })),
      })),
    };

    try {
      if (isEditing && schedaIdNumber !== undefined) {
        await updateScheda.mutateAsync({ id: schedaIdNumber, payload });
        notifications.show({ color: 'green', message: 'Scheda aggiornata' });
      } else {
        await createScheda.mutateAsync(payload);
        notifications.show({ color: 'green', message: 'Scheda creata' });
      }
      navigate(isTemplateMode ? '/admin/allenamenti/template' : `/admin/clienti/${clienteIdNumber}/schede`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel salvataggio della scheda' });
    }
  }

  if (isEditing && isLoadingScheda) {
    return <Loader />;
  }

  const isPending = createScheda.isPending || updateScheda.isPending;

  return (
    <Stack>
      <Title order={2}>
        {isTemplateMode
          ? isEditing
            ? 'Modifica template'
            : 'Nuovo template'
          : isEditing
            ? 'Modifica scheda'
            : 'Nuova scheda'}
      </Title>

      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          console.error('Validazione fallita:', formErrors);
        })}
      >
        <Stack>
          <Group grow>
            <TextInput label="Nome scheda" error={errors.nome?.message} {...register('nome')} />
            <Controller
              name="stato"
              control={control}
              render={({ field }) => (
                <Select
                  label="Stato"
                  data={[
                    { value: 'ATTIVA', label: 'Attiva' },
                    { value: 'CONCLUSA', label: 'Conclusa' },
                  ]}
                  value={field.value}
                  onChange={(value) => field.onChange(value as StatoScheda)}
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
            Giorni di allenamento
          </Title>

          {errors.giorni?.message && <Alert color="red">{errors.giorni.message}</Alert>}

          <Stack>
            {giorniFields.map((field, giornoIndex) => (
              <GiornoCard
                key={field.id}
                control={control}
                register={register}
                errors={errors}
                giornoIndex={giornoIndex}
                esercizioOptions={esercizioOptions}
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
              {isEditing ? 'Salva modifiche' : isTemplateMode ? 'Crea template' : 'Crea scheda'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}