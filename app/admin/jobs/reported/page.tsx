import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Reported jobs"
  description="Jobs flagged by users."
  metrics={[
    ['Reported', '3', 'Needs attention', 'alert']
  ]}
  filters={['All', 'Under review', 'Resolved']}
  columns={['Reference', 'Title', 'Client', 'Reason', 'Status', 'Apps']}
  rows={[
    ['#JOB-1099', 'Paint 3-bed flat', 'Urban Woodworks', 'Fraud', 'Under review', '4 apps']
  ]}
    />
  )
}
