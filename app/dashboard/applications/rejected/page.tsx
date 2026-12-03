import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Rejected applications"
  description="Rejected applications."
  metrics={[
    ['Rejected', '1', 'Stable', 'alert']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Rejected']}
  rows={[
    ['APP-1003', '#JOB-1099', 'Rejected', 'Jun 08']
  ]}
    />
  )
}
