import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Shortlisted workers"
  description="Shortlisted candidates."
  metrics={[
    ['Shortlisted', '4', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Worker', 'Job', 'Status', 'Shortlisted']}
  rows={[
    ['Chinedu Okafor', '#JOB-1048', 'Shortlisted', 'Jun 12']
  ]}
    />
  )
}
