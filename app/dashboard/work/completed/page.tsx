import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Completed jobs"
  description="Completed jobs."
  metrics={[
    ['Completed', '12', 'Stable', 'check']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Amount', 'Completed']}
  rows={[
    ['#JOB-1010', 'Bathroom plumbing', 'Completed', '₦65,000', 'Jun 10']
  ]}
    />
  )
}
