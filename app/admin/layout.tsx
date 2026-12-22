'use client'

import { RoleGuard } from '@/components/auth/role-guard'
import { DashboardShell } from '@/components/dashboard-shell'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard area="admin">
      <DashboardShell role="platform">{children}</DashboardShell>
    </RoleGuard>
  )
}
