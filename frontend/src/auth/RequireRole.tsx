import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import type { Ruolo } from '../types/common';
import { useAuth } from './useAuth';

interface RequireRoleProps {
  role: Ruolo;
  children: ReactNode;
}

export function RequireRole({ role, children }: RequireRoleProps) {
  const { isAuthenticated, isLoading, ruolo } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (ruolo !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}