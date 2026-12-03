import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Draft jobs"
  description="Saved draft jobs."
  metrics={[
    ['Drafts', '2', 'Stable', 'jobs']
  ]}
  filters={['All']}
  columns={['Reference', 'Title', 'Status', 'Budget', 'Updated']}
  rows={[
    ['#JOB-1090', 'Paint 3-bed flat', 'Draft', '₦120,000', 'Jun 12']
  ]}
    />
  )
}
