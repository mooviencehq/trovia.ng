import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Authentication settings"
  description="Configure authentication."
  metrics={[
    ['Settings', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Setting', 'Value', 'Status', 'Updated']}
  rows={[
    ['OTP length', '6', 'Active', 'Jun 12']
  ]}
    />
  )
}
