import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="My applications"
  description="Track your job applications."
  metrics={[
    ['Applications', '8', 'Stable', 'jobs']
  ]}
  filters={['All', 'Pending', 'Shortlisted', 'Accepted', 'Rejected']}
  columns={['Reference', 'Job', 'Status', 'Applied', 'Updated']}
  rows={[
    ['APP-1001', '#JOB-1048', 'Pending', 'Jun 12', 'Jun 12']
  ]}
    />
  )
}
