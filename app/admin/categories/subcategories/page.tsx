import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Subcategories"
  description="Manage subcategories."
  primaryAction={{ label: 'Add subcategory', href: '/admin/categories/subcategories' }}
  metrics={[
    ['Subcategories', '128', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active']}
  columns={['ID', 'Subcategory', 'Parent', 'Jobs', 'Status']}
  rows={[
    ['SUB-1', 'Plumbing', 'Home services', '320', 'Active']
  ]}
    />
  )
}
