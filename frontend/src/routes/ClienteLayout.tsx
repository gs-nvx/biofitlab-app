import { AppShell, Group, Title, Button, NavLink } from '@mantine/core';
import { Outlet, useNavigate, Link } from 'react-router';

import { useAuth } from '../auth/useAuth';

export function ClienteLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <AppShell header={{ height: 56 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={5}>BioFitLab</Title>
          <Button variant="subtle" size="xs" onClick={handleLogout}>
            Esci
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Group px="md" pb="md" gap="xs">
          <NavLink component={Link} to="/cliente" label="Home" />
        </Group>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}