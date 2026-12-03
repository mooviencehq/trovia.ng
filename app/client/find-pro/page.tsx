'use client'
import { useState } from 'react'
import { ArrowRight, MapPin, Search, ShieldCheck, Star } from 'lucide-react'
import { VerificationBadge } from '@/components/verification-badge'
import { Modal } from '@/components/modal'

const pros = [
  ['Chinedu Okafor','Electrician','Lagos','4.98','124 jobs','Verified'],
  ['BrightSpark Electrical','Electrical','Port Harcourt','4.92','86 jobs','Verified'],
  ['Mariam Bello','Cleaner','Ibadan','4.88','53 jobs','Verified'],
  ['Urban Woodworks','Carpenter','Lagos','4.85','71 jobs','Verified'],
  ['Kunle Adeyemi','Plumber','Abuja','4.80','38 jobs','Pending'],
]

export default function ClientFindPro() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const filtered = pros.filter(p => p.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Find a pro</div><h1>Discover trusted professionals</h1><p>Search by skill, location and rating.</p></div></div>
      <div className="table-tools" style={{marginBottom:16}}>
        <label className="search-field" style={{maxWidth:'100%'}}><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search skills, names or locations..." aria-label="Search pros"/></label>
      </div>
      <div className="dashboard-panels" style={{gridTemplateColumns:'1fr 1fr 1fr'}}>
        {filtered.map(([name,skill,loc,rating,jobs,status]) => (
          <article className="panel" key={name} style={{padding:16}}>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:10}}>
              <div className="workspace-avatar">{name.slice(0,2).toUpperCase()}</div>
              <div><b style={{fontSize:13}}>{name}</b><small style={{display:'block',color:'#777382',fontSize:11}}>{skill}</small></div>
            </div>
            <div style={{display:'flex',gap:12,fontSize:11,color:'#777382',marginBottom:12}}>
              <span><MapPin size={12}/>{loc}</span><span><Star size={12}/>{rating}</span><span>{jobs}</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <VerificationBadge nin={status==='Verified'} email={status==='Verified'} size="sm" />
              <button className="button button-outline button-small" onClick={() => setSelected([name,skill,loc,rating,jobs,status])}>View profile <ArrowRight/></button>
            </div>
          </article>
        ))}
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? selected[0] : 'Pro profile'}>
        {selected && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="workspace-avatar">{selected[0].slice(0,2).toUpperCase()}</div>
              <div><b style={{ fontSize: 14 }}>{selected[0]}</b><small style={{ display: 'block', color: '#777382', fontSize: 11 }}>{selected[1]} · {selected[2]}</small></div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
              <span><Star size={12} /> {selected[3]}</span>
              <span>{selected[4]}</span>
              <VerificationBadge nin={selected[5]==='Verified'} email={selected[5]==='Verified'} size="sm" />
            </div>
            <div className="modal-actions">
              <button className="button button-outline button-small" onClick={() => setSelected(null)}>Message</button>
              <button className="button button-primary button-small" onClick={() => setSelected(null)}>Hire this pro <ArrowRight/></button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
