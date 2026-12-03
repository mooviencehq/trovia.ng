import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Location verification logs"
  description="Location verification history."
  metrics={[
    ['Verifications', '4,210', 'Stable', 'check']
  ]}
  filters={['All', 'Verified', 'Failed']}
  columns={['ID', 'User', 'Community', 'Method', 'Status', 'Date']}
  rows={[
    ['LV-1001', 'Chinedu Okafor', 'Ikeja', 'GPS', 'Verified', 'Jun 12']
  ]}
    />
  )
}
