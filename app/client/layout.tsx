'use client'

import { RoleGuard } from '@/components/auth/role-guard'
import { DashboardShell } from '@/components/dashboard-shell'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard area="client">
      <DashboardShell role="client">{children}</DashboardShell>
    </RoleGuard>
  )
}
