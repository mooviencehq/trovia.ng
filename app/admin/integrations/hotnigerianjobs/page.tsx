import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Hot Nigerian Jobs integration"
  description="Hot Nigerian Jobs integration status."
  metrics={[
    ['Imported', '80', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Status', 'Last sync', 'Records', 'Errors']}
  rows={[
    ['HNJ-1', 'Connected', 'Jun 12', '80', '0']
  ]}
    />
  )
}
