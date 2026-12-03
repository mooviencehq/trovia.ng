import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Cancelled jobs"
  description="Cancelled jobs."
  metrics={[
    ['Cancelled', '1', 'Stable', 'alert']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Status', 'Budget', 'Cancelled']}
  rows={[
    ['#JOB-1099', 'Old job', 'Cancelled', '₦40,000', 'Jun 01']
  ]}
    />
  )
}
