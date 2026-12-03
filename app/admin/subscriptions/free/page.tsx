import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Free plan"
  description="Free plan subscribers."
  metrics={[
    ['Free users', '18,400', 'Stable', 'users']
  ]}
  filters={['All', 'Active']}
  columns={['User', 'Plan', 'Status', 'Started']}
  rows={[
    ['Chinedu Okafor', 'Free', 'Active', 'Jan 2024']
  ]}
    />
  )
}
