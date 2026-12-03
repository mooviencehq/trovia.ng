import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Applications"
  description="Review applications to your jobs."
  metrics={[
    ['Applications', '12', 'Stable', 'jobs']
  ]}
  filters={['All', 'Pending', 'Shortlisted', 'Accepted', 'Rejected']}
  columns={['Applicant', 'Job', 'Status', 'Applied', 'Rating']}
  rows={[
    ['Chinedu Okafor', '#JOB-1048', 'Pending', 'Jun 12', '4.9']
  ]}
    />
  )
}
