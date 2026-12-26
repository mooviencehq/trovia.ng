'use client'
import { Suspense } from 'react'
import { FindPro } from '@/components/client-pages'
export default function Page() { return <Suspense fallback={<div>Loading...</div>}><FindPro /></Suspense> }