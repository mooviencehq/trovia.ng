'use client'

import { useEffect, useState } from 'react'
import { Check, ChevronDown, Crosshair, Loader2, ShieldCheck } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'

type Option = { id: string; name: string }

export interface LocationValue {
  stateId?: string
  lgaId?: string
  wardId?: string
  communityId?: string
  latitude?: number
  longitude?: number
  label?: string
}

export type LocationField = 'state' | 'lga' | 'ward' | 'community'

export interface LocationFieldCopy {
  label: string
  hint?: string
  placeholder?: string
}

function Select({
  label,
  hint,
  value,
  options,
  disabled,
  loading,
  placeholder,
  onChange,
}: {
  label: string
  hint?: string
  value: string
  options: Option[]
  disabled?: boolean
  loading?: boolean
  placeholder: string
  onChange: (id: string) => void
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {hint && <span className="field-hint" style={{ display: 'block', marginTop: 2, marginBottom: 6 }}>{hint}</span>}
      <span className="select-wrap">
        <select className="input" value={value} disabled={disabled || loading} onChange={(e) => onChange(e.target.value)}>
          <option value="">{loading ? 'Loading…' : placeholder}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
        <ChevronDown aria-hidden />
      </span>
    </label>
  )
}

/** State → LGA → Ward → Community picker backed by /locations, plus GPS capture. */
export function LocationSelector({
  value,
  onChange,
  copy,
}: {
  value: LocationValue
  onChange: (v: LocationValue) => void
  /** Optional friendlier labels and hints for each level. */
  copy?: Partial<Record<LocationField, LocationFieldCopy>>
}) {
  const [states, setStates] = useState<Option[]>([])
  const [lgas, setLgas] = useState<Option[]>([])
  const [wards, setWards] = useState<Option[]>([])
  const [communities, setCommunities] = useState<Option[]>([])
  const [loading, setLoading] = useState<string | null>('states')
  const [error, setError] = useState('')
  const [gpsState, setGpsState] = useState<'idle' | 'locating' | 'done' | 'denied'>(value.latitude ? 'done' : 'idle')

  const load = async (key: string, url: string, set: (o: Option[]) => void) => {
    setLoading(key)
    setError('')
    try {
      set(((await api.get(url)) as unknown as Option[]) || [])
    } catch (err) {
      setError(errorMessage(err, 'Could not load locations.'))
    } finally {
      setLoading(null)
    }
  }

  useEffect(() => { load('states', '/locations/states', setStates) }, [])
  useEffect(() => { setLgas([]); if (value.stateId) load('lgas', `/locations/states/${value.stateId}/lgas`, setLgas) }, [value.stateId])
  useEffect(() => { setWards([]); if (value.lgaId) load('wards', `/locations/lgas/${value.lgaId}/wards`, setWards) }, [value.lgaId])
  useEffect(() => { setCommunities([]); if (value.wardId) load('communities', `/locations/wards/${value.wardId}/communities`, setCommunities) }, [value.wardId])

  const nameOf = (list: Option[], id?: string) => list.find((o) => o.id === id)?.name

  const set = (patch: Partial<LocationValue>) => {
    const next = { ...value, ...patch }
    next.label = [nameOf(communities, next.communityId), nameOf(lgas, next.lgaId), nameOf(states, next.stateId)].filter(Boolean).join(', ')
    onChange(next)
  }

  const locate = () => {
    if (!('geolocation' in navigator)) { setGpsState('denied'); return }
    setGpsState('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => { set({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }); setGpsState('done') },
      () => setGpsState('denied'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const complete = Boolean(value.communityId && value.latitude)

  return (
    <div className="stack-12">
      <div className="field-grid-2">
        <Select label={copy?.state?.label ?? 'State'} hint={copy?.state?.hint} value={value.stateId || ''} options={states} loading={loading === 'states'} placeholder={copy?.state?.placeholder ?? 'Select state'}
          onChange={(id) => set({ stateId: id, lgaId: undefined, wardId: undefined, communityId: undefined })} />
        <Select label={copy?.lga?.label ?? 'LGA'} hint={copy?.lga?.hint} value={value.lgaId || ''} options={lgas} disabled={!value.stateId} loading={loading === 'lgas'} placeholder={copy?.lga?.placeholder ?? 'Select LGA'}
          onChange={(id) => set({ lgaId: id, wardId: undefined, communityId: undefined })} />
        <Select label={copy?.ward?.label ?? 'Ward'} hint={copy?.ward?.hint} value={value.wardId || ''} options={wards} disabled={!value.lgaId} loading={loading === 'wards'} placeholder={copy?.ward?.placeholder ?? 'Select ward'}
          onChange={(id) => set({ wardId: id, communityId: undefined })} />
        <Select label={copy?.community?.label ?? 'Community'} hint={copy?.community?.hint} value={value.communityId || ''} options={communities} disabled={!value.wardId} loading={loading === 'communities'} placeholder={copy?.community?.placeholder ?? 'Select community'}
          onChange={(id) => set({ communityId: id })} />
      </div>

      {error && <p className="field-error">{error}</p>}

      <button type="button" className="btn btn-outline btn-block" onClick={locate} disabled={gpsState === 'locating'}>
        {gpsState === 'locating' ? <Loader2 className="spin" /> : <Crosshair />}
        {gpsState === 'done' ? 'Location captured — update' : 'Use my current location'}
      </button>
      {gpsState === 'denied' && (
        <p className="field-hint">We couldn&apos;t read your location. Allow location access in your browser, or continue and verify later from settings.</p>
      )}

      {complete && (
        <div className="callout callout-success">
          <ShieldCheck />
          <div><b>Location ready to verify</b><span>{value.label}</span></div>
          <Check className="callout-end" />
        </div>
      )}
    </div>
  )
}
