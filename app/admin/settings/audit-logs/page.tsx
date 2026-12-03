import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Audit logs"
  description="Audit trail."
  metrics={[
    ['Events', '320', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Actor', 'Action', 'Target', 'Date']}
  rows={[
    ['AUD-1', 'Amara Okafor', 'Updated settings', 'Platform', 'Jun 12']
  ]}
    />
  )
}
