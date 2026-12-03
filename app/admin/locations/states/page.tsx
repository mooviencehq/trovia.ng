import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="States"
  description="Manage states locations."
  primaryAction={{ label: 'Add State', href: '/admin/locations/states' }}
  metrics={[
    ['States', '37', 'Stable', 'users']
  ]}
  filters={['All', 'Active', 'Inactive']}
  columns={['ID', 'Name', 'Parent', 'Status', 'Created']}
  rows={[
    ['L-ST-1', 'State', 'Nigeria', 'Active', 'Jan 2024']
  ]}
    />
  )
}
