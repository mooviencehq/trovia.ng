import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Subscriptions"
  description="Subscriptions management."
  metrics={[
    ['Subscriptions', '₦1.2m', 'Stable', 'money']
  ]}
  filters={['All', 'Completed', 'Pending']}
  columns={['Reference', 'Party', 'Amount', 'Status', 'Date']}
  rows={[
    ['TX-1001', 'Trovia', '₦12,400', 'Completed', 'Jun 12']
  ]}
    />
  )
}
