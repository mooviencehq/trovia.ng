import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Notification preferences"
  description="Notification settings."
  metrics={[
    ['Channels', '4', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Channel', 'Status']}
  rows={[
    ['Email', 'Enabled'],
    ['Push', 'Enabled']
  ]}
    />
  )
}
