'use client'
import { AdminUsers, USER_FILTERS } from '@/components/admin-pages'
export default function Page() { return <AdminUsers title="Clients / employers" description="Everyone who can post jobs, including dual-role accounts." params={{ role: 'clients' }} filters={USER_FILTERS.slice(0, 4)} /> }
