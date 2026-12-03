import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Interview / discussion"
  description="Interview stage."
  metrics={[
    ['Interviews', '1', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Scheduled']}
  rows={[
    ['APP-1001', '#JOB-1048', 'Interview', 'Jun 14']
  ]}
    />
  )
}
