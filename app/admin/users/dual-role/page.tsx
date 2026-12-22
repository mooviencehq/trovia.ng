'use client'
import { AdminUsers } from '@/components/admin-pages'
export default function Page() { return <AdminUsers title="Dual-role accounts" description="Members who both hire and work." params={{ accountType: 'BOTH' }} /> }
