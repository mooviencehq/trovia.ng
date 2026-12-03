import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Location settings"
  description="Location settings."
  metrics={[
    ['Location', 'Verified', 'Stable', 'check']
  ]}
  filters={['All']}
  columns={['Community', 'Radius', 'Status']}
  rows={[
    ['Ikeja', '10 km', 'Verified']
  ]}
    />
  )
}
