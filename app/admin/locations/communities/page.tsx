import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Communities"
  description="Manage communities locations."
  primaryAction={{ label: 'Add Communitie', href: '/admin/locations/communities' }}
  metrics={[
    ['Communities', '12000', 'Stable', 'users']
  ]}
  filters={['All', 'Active', 'Inactive']}
  columns={['ID', 'Name', 'Parent', 'Status', 'Created']}
  rows={[
    ['L-CO-1', 'Communitie', 'Nigeria', 'Active', 'Jan 2024']
  ]}
    />
  )
}
