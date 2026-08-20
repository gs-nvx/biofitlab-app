import { Paper, Text, Group, ThemeIcon } from '@mantine/core';

interface KpiCardProps {
  label: string;
  value: string;
  color?: string;
  icon?: string;
}

export function KpiCard({ label, value, color = 'blue', icon }: KpiCardProps) {
  return (
    <Paper withBorder p="md" radius="md">
      <Group justify="space-between" align="flex-start">
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            {label}
          </Text>
          <Text size="xl" fw={700} mt={4}>
            {value}
          </Text>
        </div>
        {icon && (
          <ThemeIcon color={color} variant="light" size="lg" radius="md">
            {icon}
          </ThemeIcon>
        )}
      </Group>
    </Paper>
  );
}