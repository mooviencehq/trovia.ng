import { DashboardShell } from '@/components/dashboard-shell'

export default function ArtisanLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="artisan">{children}</DashboardShell>
}
