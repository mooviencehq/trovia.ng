import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="External feed management"
  description="Manage external job feeds."
  primaryAction={{ label: 'Add feed', href: '/admin/integrations/feeds' }}
  metrics={[
    ['Feeds', '2', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active', 'Paused']}
  columns={['ID', 'Source', 'Status', 'Last sync', 'Records']}
  rows={[
    ['FEED-1', 'Jobberman', 'Active', 'Jun 12', '120']
  ]}
    />
  )
}
