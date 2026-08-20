import { Controller, useFieldArray, type Control, type UseFormRegister, type FieldErrors } from 'react-hook-form';
import { Card, Group, TextInput, Select, Button, Stack, ActionIcon, Text } from '@mantine/core';

import { EsercizioGiornoRow } from './EsercizioGiornoRow';
import { GIORNI_SETTIMANA, type GiornoSettimana } from '../../types/allenamenti';
import type { SchedaFormValues } from './schedaForm.schema';

interface EsercizioOption {
  value: string;
  label: string;
}

interface GiornoCardProps {
  control: Control<SchedaFormValues>;
  register: UseFormRegister<SchedaFormValues>;
  errors: FieldErrors<SchedaFormValues>;
  giornoIndex: number;
  esercizioOptions: EsercizioOption[];
  onRemoveGiorno: () => void;
}

const giornoSettimanaOptions = GIORNI_SETTIMANA.map((g) => ({ value: g, label: g }));

export function GiornoCard({
  control,
  register,
  errors,
  giornoIndex,
  esercizioOptions,
  onRemoveGiorno,
}: GiornoCardProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `giorni.${giornoIndex}.esercizi`,
  });

  const giornoErrors = errors.giorni?.[giornoIndex];

  function handleAddEsercizio() {
    append({
      esercizioId: '',
      serie: 3,
      ripetizioni: 10,
      caricoKg: undefined,
      tempoRiposoSecondi: undefined,
      noteAdmin: '',
      progressioneAutomatica: false,
      incrementoKg: undefined,
    });
  }

  return (
    <Card withBorder radius="md" p="md">
      <Group justify="space-between" mb="sm">
        <Group>
          <TextInput
            placeholder="Nome giorno (es. Push, Gambe...)"
            error={giornoErrors?.nomeGiorno?.message}
            {...register(`giorni.${giornoIndex}.nomeGiorno`)}
          />
          <Controller
            name={`giorni.${giornoIndex}.giornoSettimana`}
            control={control}
            render={({ field }) => (
              <Select
                data={giornoSettimanaOptions}
                value={field.value}
                onChange={(value) => field.onChange(value as GiornoSettimana)}
                error={giornoErrors?.giornoSettimana?.message}
                w={160}
              />
            )}
          />
        </Group>
        <ActionIcon color="red" variant="subtle" onClick={onRemoveGiorno}>
          🗑
        </ActionIcon>
      </Group>

      <Stack gap="xs">
        {fields.map((field, esercizioIndex) => (
          <EsercizioGiornoRow
            key={field.id}
            control={control}
            register={register}
            errors={errors}
            giornoIndex={giornoIndex}
            esercizioIndex={esercizioIndex}
            esercizioOptions={esercizioOptions}
            onRemove={() => remove(esercizioIndex)}
          />
        ))}
      </Stack>

      {giornoErrors?.esercizi?.message && (
        <Text c="red" size="sm" mt="xs">
          {giornoErrors.esercizi.message}
        </Text>
      )}

      <Button variant="light" size="xs" mt="sm" onClick={handleAddEsercizio}>
        + Aggiungi esercizio
      </Button>
    </Card>
  );
}