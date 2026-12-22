'use client'
import { AdminJobs } from '@/components/admin-pages'
export default function Page() { return <AdminJobs title="External job feeds" description="Jobs imported from Jobberman, Hot Nigerian Jobs and other feeds." params={{ external: 'true' }} /> }
