import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Business plan"
  description="Business plan subscribers."
  metrics={[
    ['Business subscribers', '320', 'Stable', 'users']
  ]}
  filters={['All', 'Active']}
  columns={['User', 'Plan', 'Status', 'Started']}
  rows={[
    ['Adeola Home', 'Business', 'Active', 'Apr 2024']
  ]}
    />
  )
}
