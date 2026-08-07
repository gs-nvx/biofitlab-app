import { Controller, useFieldArray, type Control, type UseFormRegister, type FieldErrors } from 'react-hook-form';
import { Card, Group, Select, TextInput, Button, Stack, ActionIcon, Text } from '@mantine/core';

import { PastoCard } from './PastoCard';
import { GIORNI_SETTIMANA, type GiornoSettimana } from '../../types/allenamenti';
import type { PianoFormValues } from './pianoForm.schema';

interface AlimentoOption {
  value: string;
  label: string;
}

interface GiornoPianoCardProps {
  control: Control<PianoFormValues>;
  register: UseFormRegister<PianoFormValues>;
  errors: FieldErrors<PianoFormValues>;
  giornoIndex: number;
  alimentoOptions: AlimentoOption[];
  onRemoveGiorno: () => void;
}

const giornoSettimanaOptions = GIORNI_SETTIMANA.map((g) => ({ value: g, label: g }));

export function GiornoPianoCard({
  control,
  register,
  errors,
  giornoIndex,
  alimentoOptions,
  onRemoveGiorno,
}: GiornoPianoCardProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `giorni.${giornoIndex}.pasti`,
  });

  const giornoErrors = errors.giorni?.[giornoIndex];

  function handleAddPasto() {
    append({ tipoPasto: 'COLAZIONE', alimenti: [] });
  }

  return (
    <Card withBorder radius="md" p="md">
      <Group justify="space-between" mb="sm">
        <Group>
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
          <TextInput
            placeholder="Note giorno (opzionale)"
            style={{ minWidth: 220 }}
            {...register(`giorni.${giornoIndex}.noteGiorno`)}
          />
        </Group>
        <ActionIcon color="red" variant="subtle" onClick={onRemoveGiorno}>
          🗑
        </ActionIcon>
      </Group>

      <Stack gap="sm">
        {fields.map((field, pastoIndex) => (
          <PastoCard
            key={field.id}
            control={control}
            errors={errors}
            giornoIndex={giornoIndex}
            pastoIndex={pastoIndex}
            alimentoOptions={alimentoOptions}
            onRemovePasto={() => remove(pastoIndex)}
          />
        ))}
      </Stack>

      {giornoErrors?.pasti?.message && (
        <Text c="red" size="sm" mt="xs">
          {giornoErrors.pasti.message}
        </Text>
      )}

      <Button variant="light" size="xs" mt="sm" onClick={handleAddPasto}>
        + Aggiungi pasto
      </Button>
    </Card>
  );
}