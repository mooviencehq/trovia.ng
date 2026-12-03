import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Job categories"
  description="Manage job categories."
  primaryAction={{ label: 'Add category', href: '/admin/categories' }}
  metrics={[
    ['Categories', '24', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active']}
  columns={['ID', 'Category', 'Jobs', 'Status', 'Featured']}
  rows={[
    ['CAT-1', 'Home services', '1,240', 'Active', 'Yes']
  ]}
    />
  )
}
