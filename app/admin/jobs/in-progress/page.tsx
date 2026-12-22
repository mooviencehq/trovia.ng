'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="In-progress jobs" description="Jobs where a worker has been hired." params={{ status: 'IN_PROGRESS' }} /> }
