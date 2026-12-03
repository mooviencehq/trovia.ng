import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Wards"
  description="Manage wards locations."
  primaryAction={{ label: 'Add Ward', href: '/admin/locations/wards' }}
  metrics={[
    ['Wards', '8800', 'Stable', 'users']
  ]}
  filters={['All', 'Active', 'Inactive']}
  columns={['ID', 'Name', 'Parent', 'Status', 'Created']}
  rows={[
    ['L-WA-1', 'Ward', 'Nigeria', 'Active', 'Jan 2024']
  ]}
    />
  )
}
