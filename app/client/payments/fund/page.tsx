import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Fund wallet"
  description="Add funds to your wallet."
  primaryAction={{ label: 'Fund now', href: '/client/payments/fund' }}
  metrics={[
    ['Balance', '₦245,000', 'Stable', 'money']
  ]}
  filters={['All']}
  columns={['Method', 'Status']}
  rows={[
    ['Card', 'Available']
  ]}
    />
  )
}
