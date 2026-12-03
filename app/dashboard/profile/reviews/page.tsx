import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Reviews & ratings"
  description="Your reviews."
  metrics={[
    ['Rating', '4.9', 'Stable', 'star']
  ]}
  filters={['All']}
  columns={['Reviewer', 'Rating', 'Comment', 'Date']}
  rows={[
    ['Tunde Adebayo', '4.9', 'Excellent work', 'Jun 12']
  ]}
    />
  )
}
