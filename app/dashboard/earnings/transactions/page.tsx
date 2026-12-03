import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Transactions"
  description="Wallet transactions."
  metrics={[
    ['Transactions', '42', 'Stable', 'money']
  ]}
  filters={['All']}
  columns={['Reference', 'Type', 'Amount', 'Status', 'Date']}
  rows={[
    ['TX-1001', 'Credit', '₦65,000', 'Completed', 'Jun 12']
  ]}
    />
  )
}
