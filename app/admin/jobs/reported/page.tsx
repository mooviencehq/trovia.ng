'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="Reported jobs" description="Jobs that were taken down or have open reports." params={{ reported: 'true' }} /> }
