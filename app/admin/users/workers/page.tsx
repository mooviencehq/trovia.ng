import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Workers / artisans"
  description="Manage worker and artisan accounts."
  primaryAction={{ label: 'Invite worker', href: '/admin/users' }}
  metrics={[
    ['Total workers', '1,240', '+4.2%', 'users'],
    ['Verified', '980', '+2.1%', 'check'],
    ['Pending', '120', 'Needs review', 'alert']
  ]}
  filters={['All', 'Verified', 'Pending', 'Suspended']}
  columns={['ID', 'Name', 'Skill', 'Location', 'Status', 'Joined']}
  rows={[
    ['U-1001', 'Amara Okafor', 'Platform admin', 'Lagos', 'Active', 'Jan 2024'],
    ['U-1002', 'Tunde Adebayo', 'Client', 'Abuja', 'Active', 'Mar 2024'],
    ['U-1003', 'Chinedu Okafor', 'Artisan · Electrician', 'Lagos', 'Verified', 'Feb 2024'],
    ['U-1004', 'Mariam Bello', 'Artisan · Cleaner', 'Ibadan', 'Pending', 'Apr 2024']
  ]}
    />
  )
}
