import { useNavigate } from 'react-router';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Stack,
  Title,
  Group,
  Select,
  Switch,
  NumberInput,
  Textarea,
  Button,
  Paper,
  Checkbox,
  TextInput,
  Text,
  Divider,
  Alert,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';

import { documentoFormSchema, type DocumentoFormValues } from './documentoForm.schema';
import { useClientiList } from '../clienti/clienti.queries';
import { useAcquistiNonFatturati } from './acquisti.queries';
import { usePacchettiList } from './pacchetti.queries';
import { useCreateDocumento } from './documenti.queries';
import { calcolaAnteprimaFattura } from './fatturaCalcolo';
import type { DocumentoRequest } from '../../types/gestionale';

export function DocumentoFormPage() {
  const navigate = useNavigate();
  const { data: clientiPage } = useClientiList({ page: 0, size: 200 });
  const { data: pacchetti } = usePacchettiList();
  const createDocumento = useCreateDocumento();

  const clienteOptions = (clientiPage?.content ?? []).map((c) => ({
    value: c.id.toString(),
    label: `${c.nome} ${c.cognome}`,
  }));

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DocumentoFormValues>({
    resolver: zodResolver(documentoFormSchema),
    defaultValues: {
      clienteId: '',
      dataEmissione: new Date().toISOString().slice(0, 10),
      regimeForfettario: true,
      applicaEnpab: false,
      aliquotaIva: undefined,
      noteAdmin: '',
      righe: [],
    },
  });

  const clienteId = useWatch({ control, name: 'clienteId' });
  const regimeForfettario = useWatch({ control, name: 'regimeForfettario' });
  const applicaEnpab = useWatch({ control, name: 'applicaEnpab' });
  const aliquotaIva = useWatch({ control, name: 'aliquotaIva' });
  const righeWatch = useWatch({ control, name: 'righe' });

  const clienteIdNumber = clienteId ? Number(clienteId) : undefined;
  const { data: acquistiNonFatturati } = useAcquistiNonFatturati(clienteIdNumber as number);

  const { fields: righeFields, append, remove } = useFieldArray({ control, name: 'righe' });

  function findDescrizionePredefinita(pacchettoId: number, pacchettoNomeFallback: string): string {
    const pacchetto = pacchetti?.find((p) => p.id === pacchettoId);
    return pacchetto?.diciturafattura || pacchetto?.nome || pacchettoNomeFallback;
  }

  function handleToggleAcquisto(acquistoId: number, checked: boolean) {
    const existingIndex = righeFields.findIndex((f) => f.acquistoPacchettoId === acquistoId);

    if (checked && existingIndex === -1) {
      const acquisto = acquistiNonFatturati?.find((a) => a.id === acquistoId);
      if (!acquisto) return;
      append({
        acquistoPacchettoId: acquisto.id,
        descrizione: findDescrizionePredefinita(acquisto.pacchettoId, acquisto.pacchettoNome),
        importo: acquisto.prezzoPattuito,
      });
    } else if (!checked && existingIndex !== -1) {
      remove(existingIndex);
    }
  }

  const anteprima = calcolaAnteprimaFattura(righeWatch ?? [], applicaEnpab, regimeForfettario, aliquotaIva);

  async function onSubmit(values: DocumentoFormValues) {
    const payload: DocumentoRequest = {
      clienteId: Number(values.clienteId),
      dataEmissione: values.dataEmissione,
      regimeForfettario: values.regimeForfettario,
      applicaEnpab: values.applicaEnpab,
      aliquotaIva: values.regimeForfettario ? undefined : (values.aliquotaIva ?? undefined),
      noteAdmin: values.noteAdmin || undefined,
      righe: values.righe.map((r) => ({
        acquistoPacchettoId: r.acquistoPacchettoId,
        descrizione: r.descrizione || undefined,
        importo: r.importo,
      })),
    };

    try {
      const documento = await createDocumento.mutateAsync(payload);
      notifications.show({ color: 'green', message: 'Fattura creata' });
      navigate(`/admin/gestionale/fatture/${documento.id}`);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nella creazione della fattura' });
    }
  }

  return (
    <Stack>
      <Title order={2}>Nuova fattura</Title>

      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          console.error('Validazione fallita:', formErrors);
        })}
      >
        <Stack>
          <Controller
            name="clienteId"
            control={control}
            render={({ field }) => (
              <Select
                label="Cliente"
                placeholder="Seleziona"
                data={clienteOptions}
                searchable
                value={field.value}
                onChange={(value) => field.onChange(value ?? '')}
                error={errors.clienteId?.message}
              />
            )}
          />

          <Controller
            name="dataEmissione"
            control={control}
            render={({ field }) => (
              <DateInput
                label="Data emissione"
                value={field.value}
                onChange={field.onChange}
                error={errors.dataEmissione?.message}
              />
            )}
          />

          {clienteIdNumber && (
            <Paper withBorder p="md" radius="md">
              <Title order={5} mb="sm">
                Acquisti non fatturati
              </Title>

              {(!acquistiNonFatturati || acquistiNonFatturati.length === 0) && (
                <Alert variant="light">Nessun acquisto non fatturato per questo cliente.</Alert>
              )}

              <Stack gap="xs">
                {acquistiNonFatturati?.map((acquisto) => {
                  const isChecked = righeFields.some((f) => f.acquistoPacchettoId === acquisto.id);
                  return (
                    <Checkbox
                      key={acquisto.id}
                      label={`${acquisto.pacchettoNome} — € ${acquisto.prezzoPattuito.toFixed(2)} (${acquisto.dataAcquisto})`}
                      checked={isChecked}
                      onChange={(event) => handleToggleAcquisto(acquisto.id, event.currentTarget.checked)}
                    />
                  );
                })}
              </Stack>
            </Paper>
          )}

          {errors.righe?.message && <Alert color="red">{errors.righe.message}</Alert>}

          {righeFields.length > 0 && (
            <Paper withBorder p="md" radius="md">
              <Title order={5} mb="sm">
                Righe fattura
              </Title>
              <Stack gap="sm">
                {righeFields.map((field, index) => (
                  <Group key={field.id} align="flex-start" wrap="wrap">
                    <TextInput
                      label="Descrizione"
                      style={{ flex: 1, minWidth: 220 }}
                      {...register(`righe.${index}.descrizione`)}
                    />
                    <Controller
                      name={`righe.${index}.importo`}
                      control={control}
                      render={({ field: importoField }) => (
                        <NumberInput
                          label="Importo (€)"
                          value={importoField.value}
                          onChange={(value) => importoField.onChange(typeof value === 'number' ? value : 0)}
                          error={errors.righe?.[index]?.importo?.message}
                          decimalScale={2}
                          min={0}
                          w={140}
                        />
                      )}
                    />
                  </Group>
                ))}
              </Stack>
            </Paper>
          )}

          <Divider label="Impostazioni fiscali" labelPosition="left" mt="md" />

          <Controller
            name="regimeForfettario"
            control={control}
            render={({ field }) => (
              <Switch
                label="Regime forfettario"
                description="Esenzione IVA; marca da bollo applicata oltre € 77,47"
                checked={field.value}
                onChange={(event) => field.onChange(event.currentTarget.checked)}
              />
            )}
          />

          <Controller
            name="applicaEnpab"
            control={control}
            render={({ field }) => (
              <Switch
                label="Applica cassa ENPAB (4%)"
                checked={field.value}
                onChange={(event) => field.onChange(event.currentTarget.checked)}
              />
            )}
          />

          {!regimeForfettario && (
            <Controller
              name="aliquotaIva"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Aliquota IVA (%)"
                  value={field.value ?? ''}
                  onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                  error={errors.aliquotaIva?.message}
                  min={0}
                  max={100}
                  w={160}
                />
              )}
            />
          )}

          <Textarea label="Note admin" {...register('noteAdmin')} />

          <Paper withBorder p="md" radius="md" bg="gray.0">
            <Title order={5} mb="sm">
              Anteprima calcolo
            </Title>
            <Text size="sm" c="dimmed" mb="xs">
              Valori indicativi — il calcolo definitivo viene effettuato dal server al salvataggio.
            </Text>
            <Stack gap={4}>
              <Group justify="space-between">
                <Text size="sm">Imponibile</Text>
                <Text size="sm">€ {anteprima.imponibile.toFixed(2)}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Cassa ENPAB</Text>
                <Text size="sm">€ {anteprima.cassaEnpab.toFixed(2)}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">IVA</Text>
                <Text size="sm">€ {anteprima.iva.toFixed(2)}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Marca da bollo</Text>
                <Text size="sm">€ {anteprima.bollo.toFixed(2)}</Text>
              </Group>
              <Divider my={4} />
              <Group justify="space-between">
                <Text fw={700}>Totale</Text>
                <Text fw={700}>€ {anteprima.totale.toFixed(2)}</Text>
              </Group>
            </Stack>
          </Paper>

          <Group justify="flex-end" mt="lg">
            <Button variant="default" onClick={() => navigate(-1)}>
              Annulla
            </Button>
            <Button type="submit" loading={createDocumento.isPending}>
              Crea fattura
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}