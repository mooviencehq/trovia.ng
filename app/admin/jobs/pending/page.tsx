'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="Pending approval" description="New jobs waiting for an admin before they go live." params={{ status: 'PENDING_REVIEW' }} /> }
