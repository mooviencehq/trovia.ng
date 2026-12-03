import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="System logs"
  description="System logs."
  metrics={[
    ['Logs', '1,240', 'Stable', 'jobs']
  ]}
  filters={['All', 'Info', 'Warn', 'Error']}
  columns={['ID', 'Level', 'Message', 'Date']}
  rows={[
    ['LOG-1', 'Info', 'Service started', 'Jun 12']
  ]}
    />
  )
}
