import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Verification"
  description="Verify your account."
  metrics={[
    ['Status', 'Partial', 'Needs attention', 'alert']
  ]}
  filters={['All']}
  columns={['Type', 'Status', 'Submitted']}
  rows={[
    ['NIN', 'Pending', 'Jun 12'],
    ['Email', 'Verified', 'Jun 10']
  ]}
    />
  )
}
