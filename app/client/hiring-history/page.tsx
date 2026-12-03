import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Hiring history"
  description="Past hires."
  metrics={[
    ['Hires', '12', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Worker', 'Job', 'Date', 'Status']}
  rows={[
    ['Chinedu Okafor', '#JOB-1048', 'Jun 12', 'Completed']
  ]}
    />
  )
}
