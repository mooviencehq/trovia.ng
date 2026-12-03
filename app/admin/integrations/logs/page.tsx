import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="API integration logs"
  description="API integration logs."
  metrics={[
    ['Requests', '1,240', 'Stable', 'jobs']
  ]}
  filters={['All', 'Success', 'Error']}
  columns={['ID', 'Endpoint', 'Status', 'Response', 'Date']}
  rows={[
    ['LOG-1', '/jobs/import', '200', 'OK', 'Jun 12']
  ]}
    />
  )
}
