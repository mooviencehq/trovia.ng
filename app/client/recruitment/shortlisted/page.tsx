'use client'
import { Suspense } from 'react'
import { ClientApplications } from '@/components/client-pages'
export default function Page() { return <Suspense><ClientApplications view="shortlisted" /></Suspense> }
