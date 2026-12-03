import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Community radius settings"
  description="Configure community search radius."
  metrics={[
    ['Communities', '12,000', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Community', 'State', 'Radius (km)', 'Status', 'Updated']}
  rows={[
    ['Ikeja', 'Lagos', '10', 'Active', 'Jun 12']
  ]}
    />
  )
}
