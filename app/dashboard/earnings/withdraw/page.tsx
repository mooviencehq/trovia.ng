import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Withdraw funds"
  description="Withdraw your earnings."
  primaryAction={{ label: 'Withdraw', href: '/dashboard/earnings/withdraw' }}
  metrics={[
    ['Available', '₦245,000', 'Stable', 'money']
  ]}
  filters={['All']}
  columns={['Method', 'Status']}
  rows={[
    ['Bank transfer', 'Available']
  ]}
    />
  )
}
