'use client'
import { AdminUsers } from '@/components/admin-pages'
export default function Page() { return <AdminUsers title="Suspended accounts" description="Members who cannot sign in until reactivated." params={{ status: 'SUSPENDED' }} /> }
