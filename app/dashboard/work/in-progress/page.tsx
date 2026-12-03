import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="In-progress jobs"
  description="Jobs in progress."
  metrics={[
    ['In progress', '1', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Job', 'Status', 'Progress', 'Deadline']}
  rows={[
    ['#JOB-1051', 'Fix leaking roof', 'In progress', '40%', 'Jun 20']
  ]}
    />
  )
}
