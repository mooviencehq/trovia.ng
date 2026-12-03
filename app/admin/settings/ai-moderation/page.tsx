import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="AI moderation settings"
  description="Configure AI moderation."
  metrics={[
    ['Rules', '6', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Setting', 'Value', 'Status', 'Updated']}
  rows={[
    ['Auto-flag', 'Enabled', 'Active', 'Jun 12']
  ]}
    />
  )
}
