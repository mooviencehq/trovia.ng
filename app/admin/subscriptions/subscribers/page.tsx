import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Subscribers"
  description="All subscribers."
  metrics={[
    ['Subscribers', '1,520', 'Stable', 'users']
  ]}
  filters={['All', 'Active', 'Cancelled']}
  columns={['User', 'Plan', 'Status', 'Renewal']}
  rows={[
    ['Tunde Adebayo', 'Professional', 'Active', 'Jul 01']
  ]}
    />
  )
}
