import { Container, Title, Text } from '@mantine/core';

export function HomePage() {
  return (
    <Container py="xl">
      <Title order={1}>BioFitLab</Title>
      <Text>questa pagina la devo ancora sviluppare</Text>
      <Text>sarà semplice ma caruccia o non esisterà e rimando diretto al login</Text> 
      <Text>ci penserò</Text>
      <Text>nel frattempo aggiungi /admin o /login al path</Text>
      <Text></Text> 
      <Text c="dimmed">Provider tree attivo: Mantine + TanStack Query + Router.</Text>
    </Container>
  );
}