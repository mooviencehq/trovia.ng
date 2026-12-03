import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Matching configuration"
  description="Configure matching rules."
  metrics={[
    ['Rules', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Setting', 'Value', 'Status', 'Updated']}
  rows={[
    ['Radius km', '10', 'Active', 'Jun 12'],
    ['Min rating', '4.0', 'Active', 'Jun 12']
  ]}
    />
  )
}
