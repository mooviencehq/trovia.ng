import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Payment history"
  description="Payment history."
  metrics={[
    ['Payments', '12', 'Stable', 'money']
  ]}
  filters={['All', 'Completed', 'Pending']}
  columns={['Reference', 'Job', 'Amount', 'Status', 'Date']}
  rows={[
    ['PAY-1001', '#JOB-1048', '₦180,000', 'Completed', 'Jun 12']
  ]}
    />
  )
}
