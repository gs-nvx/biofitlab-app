import { Tabs, Stack } from '@mantine/core';
import { Link, Outlet, useLocation } from 'react-router';

const TABS = [
  { value: 'esercizi', label: 'Esercizi', to: '/admin/allenamenti/esercizi' },
  { value: 'template', label: 'Template schede', to: '/admin/allenamenti/template' },
];

export function AllenamentiLayout() {
  const location = useLocation();
  const active = TABS.find((t) => location.pathname.startsWith(t.to))?.value ?? 'esercizi';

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