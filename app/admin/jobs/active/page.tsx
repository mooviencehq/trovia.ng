'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="Active jobs" description="Open jobs taking applications." params={{ status: 'OPEN' }} /> }
