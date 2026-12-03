import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Trust scores"
  description="Trust score overview."
  metrics={[
    ['Avg score', '84', 'Stable', 'chart']
  ]}
  filters={['All']}
  columns={['User', 'Score', 'Jobs', 'Rating', 'Updated']}
  rows={[
    ['Chinedu Okafor', '92', '18', '4.9', 'Jun 12']
  ]}
    />
  )
}
