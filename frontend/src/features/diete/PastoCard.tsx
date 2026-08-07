import { Controller, useFieldArray, type Control, type FieldErrors } from 'react-hook-form';
import { Card, Group, Select, Button, Stack, ActionIcon, Text } from '@mantine/core';

import { PastoAlimentoRow } from './PastoAlimentoRow';
import { TIPI_PASTO, type TipoPasto } from '../../types/diete';
import type { PianoFormValues } from './pianoForm.schema';

interface AlimentoOption {
  value: string;
  label: string;
}

interface PastoCardProps {
  control: Control<PianoFormValues>;
  errors: FieldErrors<PianoFormValues>;
  giornoIndex: number;
  pastoIndex: number;
  alimentoOptions: AlimentoOption[];
  onRemovePasto: () => void;
}

const tipoPastoOptions = TIPI_PASTO.map((t) => ({ value: t, label: t }));

export function PastoCard({
  control,
  errors,
  giornoIndex,
  pastoIndex,
  alimentoOptions,
  onRemovePasto,
}: PastoCardProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `giorni.${giornoIndex}.pasti.${pastoIndex}.alimenti`,
  });

  const pastoErrors = errors.giorni?.[giornoIndex]?.pasti?.[pastoIndex];

  function handleAddAlimento() {
    append({ alimentoId: '', quantita: 100 });
  }

  return (
    <Card withBorder radius="sm" p="sm" bg="gray.0">
      <Group justify="space-between" mb="sm">
        <Controller
          name={`giorni.${giornoIndex}.pasti.${pastoIndex}.tipoPasto`}
          control={control}
          render={({ field }) => (
            <Select
              data={tipoPastoOptions}
              value={field.value}
              onChange={(value) => field.onChange(value as TipoPasto)}
              error={pastoErrors?.tipoPasto?.message}
              w={160}
            />
          )}
        />
        <ActionIcon color="red" variant="subtle" onClick={onRemovePasto}>
          🗑
        </ActionIcon>
      </Group>

      <Stack gap="xs">
        {fields.map((field, alimentoIndex) => (
          <PastoAlimentoRow
            key={field.id}
            control={control}
            errors={errors}
            giornoIndex={giornoIndex}
            pastoIndex={pastoIndex}
            alimentoIndex={alimentoIndex}
            alimentoOptions={alimentoOptions}
            onRemove={() => remove(alimentoIndex)}
          />
        ))}
      </Stack>

      {pastoErrors?.alimenti?.message && (
        <Text c="red" size="sm" mt="xs">
          {pastoErrors.alimenti.message}
        </Text>
      )}

      <Button variant="light" size="xs" mt="sm" onClick={handleAddAlimento}>
        + Aggiungi alimento
      </Button>
    </Card>
  );
}