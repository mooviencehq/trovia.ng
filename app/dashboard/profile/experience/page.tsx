import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Experience"
  description="Work experience."
  primaryAction={{ label: 'Add experience', href: '/dashboard/profile/experience' }}
  metrics={[
    ['Experience', '3', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Role', 'Company', 'Period', 'Status']}
  rows={[
    ['Electrician', 'BrightSpark', '2020-2024', 'Verified']
  ]}
    />
  )
}
