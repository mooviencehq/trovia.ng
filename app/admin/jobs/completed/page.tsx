'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="Completed jobs" params={{ status: 'COMPLETED' }} /> }
