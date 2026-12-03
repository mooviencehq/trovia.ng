import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Subscription plans"
  description="Manage subscription."
  metrics={[
    ['Plan', 'Free', 'Active', 'jobs']
  ]}
  filters={['All']}
  columns={['Plan', 'Price', 'Status', 'Renewal']}
  rows={[
    ['Free', '₦0', 'Active', '—']
  ]}
    />
  )
}
