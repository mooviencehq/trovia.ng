'use client'

import { RoleGuard } from '@/components/auth/role-guard'
import { DashboardShell } from '@/components/dashboard-shell'

export default function ApprenticeLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard area="apprentice">
      <DashboardShell role="apprentice">{children}</DashboardShell>
    </RoleGuard>
  )
}
