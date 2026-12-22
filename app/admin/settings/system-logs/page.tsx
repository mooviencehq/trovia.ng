'use client'
import { AdminAuditLogs, ENTITY_FILTERS } from '@/components/admin-pages'
export default function Page() { return <AdminAuditLogs title="System logs" description="Everything recorded on the platform, by area." filters={ENTITY_FILTERS} /> }
