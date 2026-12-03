import { ManagementPage } from '@/components/management-page'

export default function Page() {
  return (
    <ManagementPage
  title="Suspended accounts"
  description="Accounts currently suspended."
  metrics={[
    ['Suspended', '6', 'Stable', 'alert']
  ]}
  filters={['All']}
  columns={['ID', 'Name', 'Role', 'Reason', 'Suspended on', 'Status']}
  rows={[
    ['U-1006', 'Urban Woodworks', 'Artisan', 'Policy violation', 'Jun 01', 'Suspended']
  ]}
    />
  )
}
