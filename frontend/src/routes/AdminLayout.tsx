import {
  AppShell,
  Burger,
  Group,
  NavLink,
  Button,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet, useNavigate, Link, useLocation } from 'react-router';

import { useAuth } from '../auth/useAuth';

const COLORS = {
  header: '#FFFFFF',
  navbar: '#163F3A',
  navbarHover: '#245B52',
  primary: '#159A86',
  primaryLight: '#DDF5EE',
  background: '#F4F8F7',
  text: '#17312E',
  textSecondary: '#60736F',
  border: '#DCE8E5',
};

const menuItems = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/agenda', label: 'Agenda' },
  { to: '/admin/clienti', label: 'Clienti' },
  { to: '/admin/allenamenti', label: 'Allenamenti' },
  { to: '/admin/diete', label: 'Diete' },
  { to: '/admin/gestionale', label: 'Gestionale' },
];

export function AdminLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { logout, email } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  function isActive(to: string) {
    if (to === '/admin') {
      return location.pathname === '/admin';
    }

    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  }

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 240,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      {/* HEADER */}
      <AppShell.Header
        bg={COLORS.header}
        style={{
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Group h="100%" px="md" justify="space-between">
          <Group gap="md">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              color={COLORS.text}
            />

            <img
              src="/biofitlab-logo-bgw.jpg"
              alt="BioFitLab"
              style={{
                height: 48,
                width: 'auto',
                display: 'block',
              }}
            />
          </Group>

          <Group gap="sm">
            <Text
              size="sm"
              c={COLORS.textSecondary}
              visibleFrom="sm"
            >
              {email}
            </Text>

            <Button
              variant="light"
              color="teal"
              size="xs"
              onClick={handleLogout}
            >
              Esci
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      {/* NAVBAR */}
      <AppShell.Navbar
        p="sm"
        bg={COLORS.navbar}
        style={{
          borderRight: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {menuItems.map((item) => {
            const active = isActive(item.to);

            return (
              <NavLink
                key={item.to}
                component={Link}
                to={item.to}
                label={item.label}
                active={active}
                onClick={() => {
                  if (opened) {
                    toggle();
                  }
                }}
                styles={{
                  root: {
                    borderRadius: 8,
                    color: '#FFFFFF',
                    transition: 'background-color 150ms ease',
                    backgroundColor: active
                      ? COLORS.primary
                      : 'transparent',

                    '&:hover': {
                      backgroundColor: active
                        ? COLORS.primary
                        : COLORS.navbarHover,
                    },
                  },

                  label: {
                    fontSize: 14,
                    fontWeight: active ? 600 : 500,
                  },
                }}
              />
            );
          })}
        </div>
      </AppShell.Navbar>

      {/* MAIN CONTENT */}
      <AppShell.Main
        bg={COLORS.background}
        style={{
          minHeight: '100vh',
        }}
      >
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}