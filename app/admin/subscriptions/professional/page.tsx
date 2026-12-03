import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Professional plan"
  description="Professional plan subscribers."
  metrics={[
    ['Pro subscribers', '1,200', 'Stable', 'users']
  ]}
  filters={['All', 'Active']}
  columns={['User', 'Plan', 'Status', 'Started']}
  rows={[
    ['Tunde Adebayo', 'Professional', 'Active', 'Mar 2024']
  ]}
    />
  )
}
