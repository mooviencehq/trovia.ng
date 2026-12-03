import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Notifications"
  description="Your notifications."
  metrics={[
    ['Unread', '4', 'Stable', 'jobs']
  ]}
  filters={['All', 'Unread', 'Read']}
  columns={['Title', 'Description', 'Time', 'Status']}
  rows={[
    ['New application', 'Chinedu applied', '2 min ago', 'Unread']
  ]}
    />
  )
}
