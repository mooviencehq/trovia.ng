import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Plan configuration"
  description="Configure subscription plans."
  metrics={[
    ['Plans', '3', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Plan', 'Price', 'Features', 'Status']}
  rows={[
    ['Professional', '₦2,000/mo', 'Verified badge', 'Active']
  ]}
    />
  )
}
