import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="In-progress jobs"
  description="Jobs currently being executed."
  metrics={[
    ['In progress', '342', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Client', 'Location', 'Status', 'Apps']}
  rows={[
    ['#JOB-1051', 'Fix leaking roof', 'BrightSpark', 'Abuja', 'In progress', '5 apps']
  ]}
    />
  )
}
