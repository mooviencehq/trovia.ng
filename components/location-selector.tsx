'use client'

import { useEffect, useState } from 'react'
import { Check, ChevronDown, Crosshair, Loader2, MapPin, Search, ShieldCheck } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'

type Option = { id: string; name: string }

export interface LocationValue {
  stateId?: string
  lgaId?: string
  wardId?: string
  communityId?: string
  address?: string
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

/** Turns raw list names such as "LEKKI_PHASE_1" into readable text. */
function prettyName(name: string) {
  return name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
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
  const [query, setQuery] = useState('')
  useEffect(() => { setQuery('') }, [options])
  const q = query.trim().toLowerCase()
  const visible = q ? options.filter((o) => prettyName(o.name).toLowerCase().includes(q)) : options
  const searchable = options.length > 7
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {hint && <span className="field-hint" style={{ display: 'block', marginTop: 2, marginBottom: 6 }}>{hint}</span>}
      {searchable && !disabled && !loading && (
        <span className="input-icon" style={{ marginBottom: 6 }}>
          <Search aria-hidden />
          <input
            className="input"
            type="search"
            placeholder={`Search ${label.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </span>
      )}
      <span className="select-wrap">
        <select className="input" value={value} disabled={disabled || loading} onChange={(e) => onChange(e.target.value)}>
          <option value="">
            {loading ? 'Loading…' : searchable && q && visible.length === 0 ? 'No match. Try another word.' : placeholder}
          </option>
          {visible.map((o) => (
            <option key={o.id} value={o.id}>{prettyName(o.name)}</option>
          ))}
        </select>
        <ChevronDown aria-hidden />
      </span>
    </label>
  )
}

/** State → LGA → Ward → Community picker backed by /locations, plus GPS capture and manual address entry. */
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
  const [gpsState, setGpsState] = useState<'idle' | 'locating' | 'done' | 'denied' | 'unavailable' | 'timeout'>(value.latitude ? 'done' : 'idle')
  const [showManual, setShowManual] = useState(Boolean(value.address))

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

  const nameOf = (list: Option[], id?: string) => {
    const name = list.find((o) => o.id === id)?.name
    return name ? prettyName(name) : undefined
  }

  const set = (patch: Partial<LocationValue>) => {
    const next = { ...value, ...patch }
    next.label = [
      next.address?.trim(),
      nameOf(communities, next.communityId),
      nameOf(lgas, next.lgaId),
      nameOf(states, next.stateId),
    ].filter(Boolean).join(', ')
    onChange(next)
  }

  const locate = () => {
    if (!('geolocation' in navigator)) { setGpsState('unavailable'); return }
    setGpsState('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => { set({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }); setGpsState('done') },
      (err) => setGpsState(err.code === 1 ? 'denied' : err.code === 3 ? 'timeout' : 'unavailable'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  const complete = Boolean(value.communityId && value.latitude)
  const typedAddress = value.address?.trim() || ''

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

      <div>
        <button type="button" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }} onClick={() => setShowManual((v) => !v)}>
          <MapPin /> {typedAddress ? 'Edit typed address' : 'My street or area is not listed — type an address'}
        </button>
        {(showManual || typedAddress) && (
          <label className="field" style={{ marginTop: 6 }}>
            <span className="field-label">Street, estate or village (manual address)</span>
            <input
              className="input"
              value={value.address || ''}
              onChange={(e) => set({ address: e.target.value })}
              placeholder="e.g. 12 Adeola Street, off Admiralty Way, Lekki Phase 1"
              maxLength={160}
            />
            <span className="field-hint">Type your address in your own words. Keep it short and clear.</span>
          </label>
        )}
      </div>

      <button type="button" className="btn btn-outline btn-block" onClick={locate} disabled={gpsState === 'locating'}>
        {gpsState === 'locating' ? <Loader2 className="spin" /> : <Crosshair />}
        {gpsState === 'done' ? 'Location captured — update' : 'Use my current location'}
      </button>
      {gpsState === 'denied' && (
        <p className="field-hint">
          Location access is blocked. Open your browser menu or the lock icon in the address bar, choose Site settings, allow Location, then tap the button again.
        </p>
      )}
      {(gpsState === 'unavailable' || gpsState === 'timeout') && (
        <p className="field-hint">
          We could not get a GPS fix. Turn on your phone location (GPS), move to an open place, then try again. You can still choose your area from the list or type your address.
        </p>
      )}
      {gpsState === 'done' && !complete && (
        <p className="field-hint">Location captured. Pick a listed community to verify it with your GPS.</p>
      )}

      {complete && (
        <div className="callout callout-success">
          <ShieldCheck />
          <div><b>Location ready to verify</b><span>{value.label}</span></div>
          <Check className="callout-end" />
        </div>
      )}
      {typedAddress && !complete && (
        <p className="field-hint">Typed addresses are saved but not GPS-verified yet. You can verify later from settings.</p>
      )}
    </div>
  )
}
