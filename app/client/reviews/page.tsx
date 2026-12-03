import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Reviews & ratings"
  description="Employer reviews."
  metrics={[
    ['Rating', '4.8', 'Stable', 'star']
  ]}
  filters={['All']}
  columns={['Reviewer', 'Rating', 'Comment', 'Date']}
  rows={[
    ['Chinedu Okafor', '4.9', 'Great client', 'Jun 12']
  ]}
    />
  )
}
