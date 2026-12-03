import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="LGAs"
  description="Manage lgas locations."
  primaryAction={{ label: 'Add LGA', href: '/admin/locations/lgas' }}
  metrics={[
    ['LGAs', '774', 'Stable', 'users']
  ]}
  filters={['All', 'Active', 'Inactive']}
  columns={['ID', 'Name', 'Parent', 'Status', 'Created']}
  rows={[
    ['L-LG-1', 'LGA', 'Nigeria', 'Active', 'Jan 2024']
  ]}
    />
  )
}
