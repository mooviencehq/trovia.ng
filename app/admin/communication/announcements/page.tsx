import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Announcements"
  description="Platform announcements."
  primaryAction={{ label: 'New announcement', href: '/admin/communication/announcements' }}
  metrics={[
    ['Announcements', '12', 'Stable', 'jobs']
  ]}
  filters={['All', 'Published', 'Draft']}
  columns={['ID', 'Title', 'Audience', 'Status', 'Published']}
  rows={[
    ['AN-1001', 'New verification rollout', 'All users', 'Published', 'Jun 10']
  ]}
    />
  )
}
