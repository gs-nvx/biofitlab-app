import { AppShell, Burger, Group, NavLink, Title, Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet, useNavigate, Link } from 'react-router';

import { useAuth } from '../auth/useAuth';

export function AdminLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { logout, email } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Title order={4}>BioFitLab — Admin</Title>
          </Group>
          <Group>
            <span>{email}</span>
            <Button variant="light" size="xs" onClick={handleLogout}>
              Esci
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <NavLink component={Link} to="/admin" label="Dashboard" />
        <NavLink component={Link} to="/admin/clienti" label="Clienti" />
        <NavLink component={Link} to="/admin/esercizi" label="Esercizi" />
        <NavLink component={Link} to="/admin/categorie-alimento" label="Categorie alimento" />
        <NavLink component={Link} to="/admin/alimenti" label="Alimenti" />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}