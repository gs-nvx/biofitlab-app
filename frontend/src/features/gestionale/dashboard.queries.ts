import { useQuery } from '@tanstack/react-query';

import { fetchDashboard } from '../../api/gestionale.api';
import type { DashboardParams } from '../../types/gestionale';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  detail: (params: DashboardParams) => [...dashboardKeys.all, params] as const,
};

export function useDashboard(params: DashboardParams) {
  return useQuery({
    queryKey: dashboardKeys.detail(params),
    queryFn: () => fetchDashboard(params),
    placeholderData: (previousData) => previousData,
  });
}