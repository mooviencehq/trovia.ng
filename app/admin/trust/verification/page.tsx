import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Verification management"
  description="Manage user verifications."
  metrics={[
    ['Pending', '18', 'Needs attention', 'alert']
  ]}
  filters={['All', 'Pending', 'Approved', 'Rejected']}
  columns={['ID', 'User', 'Type', 'Status', 'Submitted']}
  rows={[
    ['V-4001', 'Mariam Bello', 'NIN + Email', 'Pending', 'Jun 12']
  ]}
    />
  )
}
