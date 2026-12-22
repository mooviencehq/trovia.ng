'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Matching configuration" description="How workers and jobs are scored against each other." keys={["matching.weights","matching.minimumScore","locations.defaultJobRadiusKm"]} /> }
