import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Accepted applications"
  description="Accepted applications."
  metrics={[
    ['Accepted', '1', 'Stable', 'check']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Accepted']}
  rows={[
    ['APP-1002', '#JOB-1032', 'Accepted', 'Jun 10']
  ]}
    />
  )
}
