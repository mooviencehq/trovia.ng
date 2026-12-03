import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Saved searches & alerts"
  description="User saved searches."
  metrics={[
    ['Saved searches', '1,200', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'User', 'Query', 'Frequency', 'Status']}
  rows={[
    ['SS-1001', 'Chinedu Okafor', 'Plumber Lagos', 'Daily', 'Active']
  ]}
    />
  )
}
