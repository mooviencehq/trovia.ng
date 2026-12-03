import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Shortlisted"
  description="Shortlisted applications."
  metrics={[
    ['Shortlisted', '2', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Shortlisted']}
  rows={[
    ['APP-1001', '#JOB-1048', 'Shortlisted', 'Jun 12']
  ]}
    />
  )
}
