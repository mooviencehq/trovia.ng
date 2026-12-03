import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="In-progress jobs"
  description="Jobs in progress."
  metrics={[
    ['In progress', '3', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Status', 'Budget', 'Progress']}
  rows={[
    ['#JOB-1051', 'Fix leaking roof', 'In progress', '₦75,000', '40%']
  ]}
    />
  )
}
