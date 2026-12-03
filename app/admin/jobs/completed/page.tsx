import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Completed jobs"
  description="Successfully completed jobs."
  metrics={[
    ['Completed', '8,912', '+12%', 'check']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Client', 'Location', 'Status', 'Apps']}
  rows={[
    ['#JOB-1010', 'Bathroom plumbing', 'Adeola Home', 'Lagos', 'Completed', '3 apps']
  ]}
    />
  )
}
