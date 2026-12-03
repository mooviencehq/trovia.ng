import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Reviews & ratings"
  description="Monitor reviews and ratings."
  metrics={[
    ['Reviews', '2,400', 'Stable', 'jobs']
  ]}
  filters={['All', 'Published', 'Flagged']}
  columns={['ID', 'Reviewer', 'Reviewee', 'Rating', 'Status', 'Date']}
  rows={[
    ['RV-1001', 'Tunde Adebayo', 'Chinedu Okafor', '4.9', 'Published', 'Jun 12']
  ]}
    />
  )
}
