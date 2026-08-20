import { Tabs, Stack } from '@mantine/core';
import { Link, Outlet, useLocation } from 'react-router';

const TABS = [
  { value: 'alimenti', label: 'Alimenti', to: '/admin/diete/alimenti' },
  { value: 'categorie', label: 'Categorie', to: '/admin/diete/categorie' },
  { value: 'template', label: 'Template piani', to: '/admin/diete/template' },
];

export function DieteLayout() {
  const location = useLocation();
  const active = TABS.find((t) => location.pathname.startsWith(t.to))?.value ?? 'alimenti';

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