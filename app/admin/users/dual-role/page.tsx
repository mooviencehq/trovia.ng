import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Dual-role accounts"
  description="Users operating as both client and worker."
  metrics={[
    ['Dual-role users', '48', '+3', 'users']
  ]}
  filters={['All', 'Active']}
  columns={['ID', 'Name', 'Client org', 'Worker skill', 'Status', 'Joined']}
  rows={[
    ['D-3001', 'Tunde Adebayo', 'Adeola Home', 'Carpentry', 'Active', 'Mar 2024']
  ]}
    />
  )
}
