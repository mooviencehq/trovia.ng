import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Matching activity"
  description="Platform matching activity."
  metrics={[
    ['Matches', '8,200', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Job', 'Matches', 'Top match', 'Status', 'Date']}
  rows={[
    ['MA-1001', '#JOB-1048', '12', 'Chinedu Okafor', 'Active', 'Jun 12']
  ]}
    />
  )
}
