import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Featured jobs"
  description="Promoted job listings."
  metrics={[
    ['Featured jobs', '24', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active', 'Expired']}
  columns={['Reference', 'Title', 'Client', 'Location', 'Fee', 'Status']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Adeola Home', 'Lagos', '₦5,000', 'Featured']
  ]}
    />
  )
}
