import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Earnings summary"
  description="Earnings overview."
  metrics={[
    ['Total earnings', '₦1.2m', 'Stable', 'money']
  ]}
  filters={['All']}
  columns={['Period', 'Earnings', 'Jobs', 'Status']}
  rows={[
    ['Jun 2025', '₦245,000', '4', 'Completed']
  ]}
    />
  )
}
