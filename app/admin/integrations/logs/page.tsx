'use client'
import { AdminAuditLogs } from '@/components/admin-pages'
export default function Page() { return <AdminAuditLogs title="API integration logs" description="Every feed sync: what was imported, skipped or failed." entity="ExternalFeed" /> }
