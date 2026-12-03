import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Complaints"
  description="User complaints."
  metrics={[
    ['Open complaints', '5', 'Needs attention', 'alert']
  ]}
  filters={['All', 'Open', 'Resolved']}
  columns={['ID', 'Complainant', 'Other party', 'Category', 'Status', 'Date']}
  rows={[
    ['CM-1001', 'Tunde Adebayo', 'Chinedu Okafor', 'Payment', 'Open', 'Jun 12']
  ]}
    />
  )
}
