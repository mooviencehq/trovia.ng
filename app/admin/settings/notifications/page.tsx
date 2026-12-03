import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Notification settings"
  description="Configure notifications."
  metrics={[
    ['Channels', '4', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Channel', 'Status', 'Updated']}
  rows={[
    ['Email', 'Enabled', 'Jun 12'],
    ['Push', 'Enabled', 'Jun 12']
  ]}
    />
  )
}
