import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Featured jobs"
  description="Your featured jobs."
  metrics={[
    ['Featured', '1', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Fee', 'Status', 'Expires']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', '₦5,000', 'Featured', 'Jul 01']
  ]}
    />
  )
}
