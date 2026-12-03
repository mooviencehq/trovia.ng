import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Pending approval"
  description="Jobs awaiting admin approval."
  primaryAction={{ label: 'Review', href: '/admin/jobs' }}
  metrics={[
    ['Pending jobs', '7', 'Needs review', 'alert']
  ]}
  filters={['All', 'Pending']}
  columns={['Reference', 'Title', 'Client', 'Location', 'Status', 'Apps']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Adeola Home', 'Lagos', 'Open', '12 apps'],
    ['#JOB-1032', 'Garden landscaping', 'Adeola Home', 'Lagos', 'Open', '8 apps'],
    ['#JOB-1051', 'Fix leaking roof', 'BrightSpark', 'Abuja', 'In progress', '5 apps']
  ]}
    />
  )
}
