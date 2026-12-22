'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="Featured jobs" description="Featured, urgent and sponsored jobs." params={{ promoted: 'true' }} /> }
