import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Skills management"
  description="Manage skills."
  primaryAction={{ label: 'Add skill', href: '/admin/categories/skills' }}
  metrics={[
    ['Skills', '320', 'Stable', 'jobs']
  ]}
  filters={['All', 'Active']}
  columns={['ID', 'Skill', 'Category', 'Workers', 'Status']}
  rows={[
    ['SK-1', 'Pipe fitting', 'Plumbing', '420', 'Active']
  ]}
    />
  )
}
