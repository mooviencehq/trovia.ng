import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="User verification"
  description="Review submitted verification documents."
  primaryAction={{ label: 'Review queue', href: '/admin/users/verification' }}
  metrics={[
    ['Pending verifications', '18', 'Needs attention', 'alert']
  ]}
  filters={['All', 'Pending', 'Approved', 'Rejected']}
  columns={['ID', 'User', 'Type', 'Submitted', 'Status', 'Action']}
  rows={[
    ['V-4001', 'Mariam Bello', 'NIN + Email', 'Jun 12', 'Pending', 'Review'],
    ['V-4002', 'Kunle Adeyemi', 'NIN', 'Jun 11', 'Pending', 'Review']
  ]}
    />
  )
}
