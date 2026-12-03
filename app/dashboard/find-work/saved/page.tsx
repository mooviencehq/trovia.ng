import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Saved jobs"
  description="Saved job opportunities."
  metrics={[
    ['Saved', '5', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Location', 'Budget', 'Saved']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Lagos', '₦180,000', 'Jun 12']
  ]}
    />
  )
}
