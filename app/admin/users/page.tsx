'use client'
import { AdminUsers, USER_FILTERS } from '@/components/admin-pages'
export default function Page() { return <AdminUsers title="All users" description="Everyone on Trovia: workers, clients and admins." filters={USER_FILTERS} /> }
