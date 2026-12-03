import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Job applications"
  description="Monitor all job applications."
  metrics={[
    ['Applications', '12,400', '+6.4%', 'jobs']
  ]}
  filters={['All', 'Pending', 'Accepted', 'Rejected']}
  columns={['Reference', 'Job', 'Applicant', 'Status', 'Applied', 'Actions']}
  rows={[
    ['APP-1001', '#JOB-1048', 'Chinedu Okafor', 'Pending', 'Jun 12', 'Review']
  ]}
    />
  )
}
