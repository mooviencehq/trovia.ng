import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Jobberman integration"
  description="Jobberman integration status."
  metrics={[
    ['Imported', '120', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Status', 'Last sync', 'Records', 'Errors']}
  rows={[
    ['JB-1', 'Connected', 'Jun 12', '120', '0']
  ]}
    />
  )
}
