import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Subscription plans"
  description="Manage subscription."
  metrics={[
    ['Plan', 'Professional', 'Active', 'jobs']
  ]}
  filters={['All']}
  columns={['Plan', 'Price', 'Status', 'Renewal']}
  rows={[
    ['Professional', '₦2,000/mo', 'Active', 'Jul 01']
  ]}
    />
  )
}
