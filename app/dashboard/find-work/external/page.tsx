import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="External jobs"
  description="Jobs from external platforms."
  metrics={[
    ['External', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Source', 'Location', 'Budget']}
  rows={[
    ['EXT-1001', 'Site supervisor', 'Jobberman', 'Lagos', '₦250,000']
  ]}
    />
  )
}
