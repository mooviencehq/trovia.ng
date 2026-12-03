import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Work history"
  description="Your work history."
  metrics={[
    ['Jobs', '24', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Client', 'Amount', 'Date']}
  rows={[
    ['#JOB-1010', 'Bathroom plumbing', 'Adeola Home', '₦65,000', 'Jun 10']
  ]}
    />
  )
}
