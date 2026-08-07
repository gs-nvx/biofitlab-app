import { Container, Title, Text } from '@mantine/core';

export function NotFoundPage() {
  return (
    <Container py="xl">
      <Title order={2}>404</Title>
      <Text c="dimmed">Pagina non trovata.</Text>
    </Container>
  );
}