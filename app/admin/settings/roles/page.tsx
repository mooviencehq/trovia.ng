import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Admin roles & permissions"
  description="Manage admin roles."
  primaryAction={{ label: 'Add role', href: '/admin/settings/roles' }}
  metrics={[
    ['Roles', '4', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Role', 'Permissions', 'Users', 'Status']}
  rows={[
    ['Super admin', 'All', '2', 'Active']
  ]}
    />
  )
}
