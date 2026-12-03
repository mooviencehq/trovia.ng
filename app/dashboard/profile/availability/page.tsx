import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Availability"
  description="Set availability."
  metrics={[
    ['Available', 'Yes', 'Stable', 'check']
  ]}
  filters={['All']}
  columns={['Day', 'Status', 'Hours']}
  rows={[
    ['Mon-Fri', 'Available', '9am-5pm']
  ]}
    />
  )
}
