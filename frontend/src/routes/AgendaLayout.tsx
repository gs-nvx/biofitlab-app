import { Tabs, Stack } from '@mantine/core';
import { Link, Outlet, useLocation } from 'react-router';

const TABS = [
  { value: 'appuntamenti', label: 'Agenda', to: '/admin/agenda/appuntamenti' },
  { value: 'disponibilita', label: 'Disponibilit\u00e0', to: '/admin/agenda/disponibilita' },
];

export function AgendaLayout() {
  const location = useLocation();
  const active = TABS.find((t) => location.pathname.startsWith(t.to))?.value ?? 'appuntamenti';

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