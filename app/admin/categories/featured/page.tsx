import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Featured categories"
  description="Manage featured categories."
  metrics={[
    ['Featured', '6', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Category', 'Position', 'Status', 'Updated']}
  rows={[
    ['FC-1', 'Home services', '1', 'Active', 'Jun 12']
  ]}
    />
  )
}
