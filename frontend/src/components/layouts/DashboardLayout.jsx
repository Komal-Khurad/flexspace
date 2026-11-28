import React from 'react';
import { Outlet } from 'react-router-dom';
import { FlexSpaceDashboardShell } from '../dashboard/FlexSpaceDashboardShell';

export default function DashboardLayout() {
  return (
    <FlexSpaceDashboardShell>
      <Outlet />
    </FlexSpaceDashboardShell>
  );
}


