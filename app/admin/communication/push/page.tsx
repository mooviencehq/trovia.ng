import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Push notifications"
  description="Manage push notifications."
  primaryAction={{ label: 'Send push', href: '/admin/communication/push' }}
  metrics={[
    ['Push sent', '8,200', 'Stable', 'jobs']
  ]}
  filters={['All', 'Sent', 'Scheduled']}
  columns={['ID', 'Title', 'Audience', 'Status', 'Sent']}
  rows={[
    ['PN-1001', 'Job alert', 'Workers', 'Sent', 'Jun 12']
  ]}
    />
  )
}
