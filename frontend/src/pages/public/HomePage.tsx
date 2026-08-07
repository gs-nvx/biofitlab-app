import { Container, Title, Text } from '@mantine/core';

export function HomePage() {
  return (
    <Container py="xl">
      <Title order={1}>BioFitLab</Title>
      <Text c="dimmed">Provider tree attivo: Mantine + TanStack Query + Router.</Text>
    </Container>
  );
}