import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Active jobs"
  description="Your active jobs."
  metrics={[
    ['Active', '2', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Budget', 'Start']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Active', '₦180,000', 'Jun 12']
  ]}
    />
  )
}
