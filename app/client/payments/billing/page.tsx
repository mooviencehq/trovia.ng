import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Billing"
  description="Billing details."
  metrics={[
    ['Invoices', '3', 'Stable', 'money']
  ]}
  filters={['All']}
  columns={['Invoice', 'Amount', 'Status', 'Date']}
  rows={[
    ['INV-1001', '₦2,000', 'Paid', 'Jun 01']
  ]}
    />
  )
}
