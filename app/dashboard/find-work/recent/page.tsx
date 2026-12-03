import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Recently viewed"
  description="Recently viewed jobs."
  metrics={[
    ['Viewed', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Location', 'Budget', 'Viewed']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Lagos', '₦180,000', 'Jun 12']
  ]}
    />
  )
}
