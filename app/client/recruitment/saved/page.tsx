import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Saved workers"
  description="Saved worker profiles."
  metrics={[
    ['Saved', '6', 'Stable', 'users']
  ]}
  filters={['All']}
  columns={['Worker', 'Skill', 'Location', 'Rating']}
  rows={[
    ['Chinedu Okafor', 'Electrician', 'Lagos', '4.9']
  ]}
    />
  )
}
