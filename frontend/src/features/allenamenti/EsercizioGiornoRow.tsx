import { Controller, type Control, type UseFormRegister, type FieldErrors } from 'react-hook-form';
import { Select, NumberInput, TextInput, ActionIcon, Group, Paper, Switch, Stack } from '@mantine/core';

import type { SchedaFormValues } from './schedaForm.schema';

interface EsercizioOption {
  value: string;
  label: string;
}

interface EsercizioGiornoRowProps {
  control: Control<SchedaFormValues>;
  register: UseFormRegister<SchedaFormValues>;
  errors: FieldErrors<SchedaFormValues>;
  giornoIndex: number;
  esercizioIndex: number;
  esercizioOptions: EsercizioOption[];
  onRemove: () => void;
}

export function EsercizioGiornoRow({
  control,
  register,
  errors,
  giornoIndex,
  esercizioIndex,
  esercizioOptions,
  onRemove,
}: EsercizioGiornoRowProps) {
  const basePath = `giorni.${giornoIndex}.esercizi.${esercizioIndex}` as const;
  const rowErrors = errors.giorni?.[giornoIndex]?.esercizi?.[esercizioIndex];

  return (
    <Paper withBorder p="sm" radius="sm">
      <Stack gap="xs">
        <Group align="flex-start" wrap="wrap">
          <Controller
            name={`${basePath}.esercizioId`}
            control={control}
            render={({ field }) => (
              <Select
                label="Esercizio"
                placeholder="Seleziona"
                data={esercizioOptions}
                searchable
                value={field.value}
                onChange={(value) => field.onChange(value ?? '')}
                error={rowErrors?.esercizioId?.message}
                style={{ minWidth: 220 }}
              />
            )}
          />
          <Controller
            name={`${basePath}.serie`}
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Serie"
                value={field.value}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                error={rowErrors?.serie?.message}
                min={1}
                w={90}
              />
            )}
          />
          <Controller
            name={`${basePath}.ripetizioni`}
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Ripetizioni"
                value={field.value}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : 0)}
                error={rowErrors?.ripetizioni?.message}
                min={1}
                w={100}
              />
            )}
          />
          <Controller
            name={`${basePath}.caricoKg`}
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Carico (kg)"
                value={field.value ?? ''}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                decimalScale={1}
                w={110}
              />
            )}
          />
          <Controller
            name={`${basePath}.tempoRiposoSecondi`}
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Riposo (sec)"
                value={field.value ?? ''}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                w={110}
              />
            )}
          />
          <TextInput label="Note" style={{ flex: 1, minWidth: 160 }} {...register(`${basePath}.noteAdmin`)} />
          <ActionIcon color="red" variant="subtle" mt="xl" onClick={onRemove}>
            🗑
          </ActionIcon>
        </Group>

        <Group align="flex-end">
          <Controller
            name={`${basePath}.progressioneAutomatica`}
            control={control}
            render={({ field }) => (
              <Switch
                label="Progressione automatica"
                description="Incrementa il carico se il cliente riporta RPE ≤ 7"
                checked={field.value}
                onChange={(event) => field.onChange(event.currentTarget.checked)}
                error={rowErrors?.progressioneAutomatica?.message}
              />
            )}
          />
          <Controller
            name={`${basePath}.incrementoKg`}
            control={control}
            render={({ field }) => (
              <NumberInput
                label="Incremento (kg)"
                value={field.value ?? ''}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                decimalScale={1}
                w={130}
              />
            )}
          />
        </Group>
      </Stack>
    </Paper>
  );
}