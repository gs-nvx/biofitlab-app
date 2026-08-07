import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Select, NumberInput, ActionIcon, Group } from '@mantine/core';

import type { PianoFormValues } from './pianoForm.schema';

interface AlimentoOption {
  value: string;
  label: string;
}

interface PastoAlimentoRowProps {
  control: Control<PianoFormValues>;
  errors: FieldErrors<PianoFormValues>;
  giornoIndex: number;
  pastoIndex: number;
  alimentoIndex: number;
  alimentoOptions: AlimentoOption[];
  onRemove: () => void;
}

export function PastoAlimentoRow({
  control,
  errors,
  giornoIndex,
  pastoIndex,
  alimentoIndex,
  alimentoOptions,
  onRemove,
}: PastoAlimentoRowProps) {
  const basePath = `giorni.${giornoIndex}.pasti.${pastoIndex}.alimenti.${alimentoIndex}` as const;
  const rowErrors = errors.giorni?.[giornoIndex]?.pasti?.[pastoIndex]?.alimenti?.[alimentoIndex];

  return (
    <Group align="flex-start" wrap="wrap">
      <Controller
        name={`${basePath}.alimentoId`}
        control={control}
        render={({ field }) => (
          <Select
            label="Alimento"
            placeholder="Seleziona"
            data={alimentoOptions}
            searchable
            value={field.value}
            onChange={(value) => field.onChange(value ?? '')}
            error={rowErrors?.alimentoId?.message}
            style={{ minWidth: 220 }}
          />
        )}
      />
      <Controller
        name={`${basePath}.quantita`}
        control={control}
        render={({ field }) => (
          <NumberInput
            label="Quantita' (g)"
            value={field.value}
            onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
            error={rowErrors?.quantita?.message}
            min={1}
            w={110}
          />
        )}
      />
      <ActionIcon color="red" variant="subtle" mt="xl" onClick={onRemove}>
        🗑
      </ActionIcon>
    </Group>
  );
}