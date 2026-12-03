import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Skills"
  description="Manage your skills."
  primaryAction={{ label: 'Add skill', href: '/dashboard/profile/skills' }}
  metrics={[
    ['Skills', '6', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Skill', 'Level', 'Category', 'Verified']}
  rows={[
    ['Pipe fitting', 'Expert', 'Plumbing', 'Yes']
  ]}
    />
  )
}
