import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Active jobs"
  description="Your active job postings."
  metrics={[
    ['Active jobs', '6', 'Stable', 'jobs']
  ]}
  filters={['All', 'Open']}
  columns={['Reference', 'Title', 'Status', 'Budget', 'Apps']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Open', '₦180,000', '12']
  ]}
    />
  )
}
