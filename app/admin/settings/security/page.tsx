import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Security settings"
  description="Configure security."
  metrics={[
    ['Settings', '12', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Setting', 'Value', 'Status', 'Updated']}
  rows={[
    ['2FA', 'Enabled', 'Active', 'Jun 12']
  ]}
    />
  )
}
