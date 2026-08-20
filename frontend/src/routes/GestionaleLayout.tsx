import { Tabs, Stack } from '@mantine/core';
import { Link, Outlet, useLocation } from 'react-router';

const TABS = [
  { value: 'pacchetti', label: 'Pacchetti', to: '/admin/gestionale/pacchetti' },
  { value: 'fatture', label: 'Fatture', to: '/admin/gestionale/fatture' },
];

export function GestionaleLayout() {
  const location = useLocation();
  const active = TABS.find((t) => location.pathname.startsWith(t.to))?.value ?? 'pacchetti';

  return (
    <Stack>
      <Tabs value={active}>
        <Tabs.List>
          {TABS.map((tab) => (
            <Tabs.Tab
                key={tab.value}
                value={tab.value}
                renderRoot={(props) => <Link to={tab.to} {...props} />}
            >
                {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      <Outlet />
    </Stack>
  );
}