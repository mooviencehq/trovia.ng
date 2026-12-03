import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Messages monitoring"
  description="Monitor platform messages (metadata only)."
  metrics={[
    ['Threads', '3,400', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active', 'Flagged']}
  columns={['Thread', 'Participants', 'Messages', 'Last activity', 'Status']}
  rows={[
    ['TH-1001', 'Tunde ↔ Chinedu', '42', 'Jun 12', 'Active']
  ]}
    />
  )
}
