import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="AI recommendations"
  description="AI recommendation activity."
  metrics={[
    ['AI recs', '4,100', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['ID', 'Job', 'Recommended', 'Accepted', 'Accuracy', 'Date']}
  rows={[
    ['AI-1001', '#JOB-1048', '5', '2', '82%', 'Jun 12']
  ]}
    />
  )
}
