import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Transactions"
  description="Wallet transactions."
  metrics={[
    ['Transactions', '42', 'Stable', 'money']
  ]}
  filters={['All', 'Completed', 'Pending']}
  columns={['Reference', 'Type', 'Amount', 'Status', 'Date']}
  rows={[
    ['TX-1001', 'Deposit', '₦50,000', 'Completed', 'Jun 12']
  ]}
    />
  )
}
