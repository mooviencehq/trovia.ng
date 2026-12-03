import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Hired workers"
  description="Workers you have hired."
  metrics={[
    ['Hired', '3', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Worker', 'Job', 'Start date', 'Status']}
  rows={[
    ['Chinedu Okafor', '#JOB-1048', 'Jun 12', 'Active']
  ]}
    />
  )
}
