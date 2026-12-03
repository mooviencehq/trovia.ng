import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Job alerts"
  description="Manage job alerts."
  primaryAction={{ label: 'Create alert', href: '/dashboard/find-work/alerts' }}
  metrics={[
    ['Alerts', '3', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Title', 'Category', 'Location', 'Frequency']}
  rows={[
    ['Plumber Lagos', 'Plumbing', 'Lagos', 'Daily']
  ]}
    />
  )
}
