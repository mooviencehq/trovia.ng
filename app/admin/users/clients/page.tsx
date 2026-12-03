import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Clients / employers"
  description="Manage employer accounts."
  primaryAction={{ label: 'Invite client', href: '/admin/users' }}
  metrics={[
    ['Total clients', '320', '+1.8%', 'users'],
    ['Active', '298', 'Stable', 'check']
  ]}
  filters={['All', 'Active', 'Suspended']}
  columns={['ID', 'Name', 'Business', 'Location', 'Status', 'Joined']}
  rows={[
    ['C-2001', 'Adeola Home & Co.', 'Home services', 'Lagos', 'Active', 'Mar 2024'],
    ['C-2002', 'BrightSpark Electrical', 'Electrical', 'Abuja', 'Active', 'Apr 2024']
  ]}
    />
  )
}
