import { AdminJobs } from '@/components/admin-pages'
export default function Page() {
  return <AdminJobs title="Direct hire requests" description="Jobs a client created to request one specific pro." params={{ requested: 'true' }} />
}