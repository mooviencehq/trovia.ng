import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Moderation queue"
  description="Content moderation queue."
  metrics={[
    ['Queue', '9', 'Needs attention', 'alert']
  ]}
  filters={['All', 'Pending', 'Resolved']}
  columns={['ID', 'Content', 'Type', 'Reporter', 'Status', 'Date']}
  rows={[
    ['MQ-1001', 'Job post', 'Job', 'System', 'Pending', 'Jun 12']
  ]}
    />
  )
}
