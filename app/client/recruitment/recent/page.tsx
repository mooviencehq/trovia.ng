import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Recently viewed workers"
  description="Recently viewed profiles."
  metrics={[
    ['Viewed', '8', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Worker', 'Skill', 'Location', 'Viewed']}
  rows={[
    ['Chinedu Okafor', 'Electrician', 'Lagos', 'Jun 12']
  ]}
    />
  )
}
