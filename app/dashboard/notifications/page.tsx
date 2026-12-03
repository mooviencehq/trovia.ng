import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Notifications"
  description="Your notifications."
  metrics={[
    ['Unread', '3', 'Stable', 'jobs']
  ]}
  filters={['All', 'Unread', 'Read']}
  columns={['Title', 'Description', 'Time', 'Status']}
  rows={[
    ['New message', 'Tunde sent a message', '1 hour ago', 'Unread']
  ]}
    />
  )
}
