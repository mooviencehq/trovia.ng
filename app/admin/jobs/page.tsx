'use client'
import { AdminJobs, JOB_FILTERS } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="All jobs" description="Every job on the platform." filters={JOB_FILTERS} /> }
