import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="External job feeds"
  description="Jobs imported from external platforms."
  metrics={[
    ['External jobs', '120', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active', 'Expired']}
  columns={['Reference', 'Title', 'Source', 'Location', 'Status', 'Imported']}
  rows={[
    ['EXT-1001', 'Site supervisor', 'Jobberman', 'Lagos', 'Active', 'Jun 12']
  ]}
    />
  )
}
