'use client'

import { useState } from 'react'
import { Check, ChevronDown, MapPin, ShieldCheck } from 'lucide-react'

const data: Record<string, Record<string, string[]>> = {
  Lagos: {
    Ikeja: ['Ikeja GRA', 'Opebi', 'Allen Avenue'],
    'Lagos Mainland': ['Yaba', 'Ebute Metta', 'Iwaya'],
  },
  Abuja: {
    'Municipal Area Council': ['Wuse', 'Garki', 'Maitama'],
  },
}

export function LocationSelector({ onChange, onVerify }: { onChange?: (v: { state: string; lga: string; ward: string; community: string }) => void; onVerify?: (v: boolean) => void }) {
  const [state, setState] = useState('')
  const [lga, setLga] = useState('')
  const [ward, setWard] = useState('')
  const [community, setCommunity] = useState('')
  const [verified, setVerified] = useState(false)

  const states = Object.keys(data)
  const lgas = state ? Object.keys(data[state]) : []
  const wards = state && lga ? data[state][lga] : []

  const update = (next: Partial<{ state: string; lga: string; ward: string; community: string }>) => {
    const v = { state, lga, ward, community, ...next }
    setState(v.state); setLga(v.lga); setWard(v.ward); setCommunity(v.community)
    onChange?.(v)
  }

  const verify = () => {
    if (state && lga && ward && community) { setVerified(true); onVerify?.(true) }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="auth-role">
        <label>State</label>
        <div>
          <select className="auth-input" value={state} onChange={(e) => update({ state: e.target.value, lga: '', ward: '', community: '' })}>
            <option value="">Select state</option>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="auth-role">
        <label>LGA</label>
        <div>
          <select className="auth-input" value={lga} onChange={(e) => update({ lga: e.target.value, ward: '', community: '' })} disabled={!state}>
            <option value="">Select LGA</option>
            {lgas.map((l) => <option key={l}>{l}</option>)}
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="auth-role">
        <label>Ward / Community</label>
        <div>
          <select className="auth-input" value={ward} onChange={(e) => update({ ward: e.target.value })} disabled={!lga}>
            <option value="">Select ward</option>
            {wards.map((w) => <option key={w}>{w}</option>)}
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="auth-role">
        <label>Community</label>
        <div>
          <select className="auth-input" value={community} onChange={(e) => update({ community: e.target.value })} disabled={!ward}>
            <option value="">Select community</option>
            {wards.map((w) => <option key={w}>{w}</option>)}
          </select>
          <ChevronDown />
        </div>
      </div>

      <button type="button" className="button button-outline button-small" onClick={verify} disabled={!state || !lga || !ward || !community}>
        <MapPin /> Verify current location
      </button>

      {verified && (
        <div style={{ padding: 12, borderRadius: 10, background: '#e8f7ee', border: '1px solid #bfe7cf', fontSize: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <ShieldCheck size={16} color="#1f7a45" />
          <div>
            <b style={{ color: '#1f7a45' }}>Location verified</b>
            <div style={{ color: '#2d6a45', fontSize: 11 }}>{community}, {lga}, {state}</div>
          </div>
          <Check size={16} color="#1f7a45" style={{ marginLeft: 'auto' }} />
        </div>
      )}

      {!verified && state && lga && ward && community && (
        <div style={{ fontSize: 11, color: '#777382' }}>
          GPS and phone location verification may be required. If they do not match, you will be asked to resolve the discrepancy.
        </div>
      )}
    </div>
  )
}