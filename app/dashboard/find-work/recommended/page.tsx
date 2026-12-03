import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Recommended jobs"
  description="Jobs recommended for you."
  metrics={[
    ['Recommended', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Location', 'Budget', 'Match']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Lagos', '₦180,000', '92%']
  ]}
    />
  )
}
