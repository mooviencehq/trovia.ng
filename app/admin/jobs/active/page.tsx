import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Active jobs"
  description="Currently open jobs."
  metrics={[
    ['Active jobs', '1,284', '+8.2%', 'jobs']
  ]}
  filters={['All', 'Open']}
  columns={['Reference', 'Title', 'Client', 'Location', 'Status', 'Apps']}
  rows={[
    ['#JOB-1048', 'Kitchen cabinet installation', 'Adeola Home', 'Lagos', 'Open', '12 apps'],
    ['#JOB-1032', 'Garden landscaping', 'Adeola Home', 'Lagos', 'Open', '8 apps'],
    ['#JOB-1051', 'Fix leaking roof', 'BrightSpark', 'Abuja', 'In progress', '5 apps']
  ]}
    />
  )
}
