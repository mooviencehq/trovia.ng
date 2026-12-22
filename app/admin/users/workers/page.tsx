'use client'
import { AdminUsers, USER_FILTERS } from '@/components/admin-pages'
export default function Page() { return <AdminUsers title="Workers / artisans" description="Everyone who can apply for work, including dual-role accounts." params={{ role: 'workers' }} filters={USER_FILTERS.slice(0, 4)} /> }
