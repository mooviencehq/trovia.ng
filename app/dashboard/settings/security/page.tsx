import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Security"
  description="Security settings."
  metrics={[
    ['Settings', '6', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Setting', 'Status']}
  rows={[
    ['2FA', 'Enabled']
  ]}
    />
  )
}
