import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Nearby jobs"
  description="Jobs near your community."
  metrics={[
    ['Nearby', '12', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Location', 'Distance', 'Budget']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Lagos', '2.1 km', '₦180,000']
  ]}
    />
  )
}
