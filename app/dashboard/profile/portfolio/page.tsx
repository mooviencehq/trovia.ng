import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Portfolio"
  description="Your work portfolio."
  primaryAction={{ label: 'Upload work', href: '/dashboard/profile/portfolio' }}
  metrics={[
    ['Items', '8', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Project', 'Category', 'Date', 'Status']}
  rows={[
    ['Kitchen cabinets', 'Carpentry', 'Jun 12', 'Published']
  ]}
    />
  )
}
