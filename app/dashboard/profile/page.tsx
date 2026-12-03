'use client'
import { useState } from 'react'
import { Check, MapPin, Save, ShieldCheck, Star, Wrench } from 'lucide-react'
import { VerificationBadge, VerificationChecks } from '@/components/verification-badge'
import { Modal } from '@/components/modal'

export default function ArtisanProfile() {
  const [saved, setSaved] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [workTitle, setWorkTitle] = useState('')
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">My profile</div><h1>Chinedu Okafor</h1><p>Manage your professional profile and portfolio.</p></div><button className="button button-primary" onClick={()=>setSaved(true)}><Save/>Save changes</button></div>
      {saved && <div role="status" className="toast-note">Profile updated.<button onClick={()=>setSaved(false)} aria-label="Dismiss">×</button></div>}
      <div className="dashboard-panels" style={{gridTemplateColumns:'1fr 1fr'}}>
        <article className="panel"><div className="panel-heading"><div><h2>Profile details</h2><p>Your public info</p></div></div>
          <div style={{display:'grid',gap:12}}>
            <div><label className="auth-label">Display name</label><input className="auth-input" defaultValue="Chinedu Okafor"/></div>
            <div><label className="auth-label">Skill / trade</label><input className="auth-input" defaultValue="Electrician"/></div>
            <div><label className="auth-label">Location</label><input className="auth-input" defaultValue="Lagos, Nigeria"/></div>
            <div><label className="auth-label">Hourly rate</label><input className="auth-input" defaultValue="₦5,000/hr"/></div>
          </div>
          <div style={{marginTop:12,display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><VerificationBadge nin email size="md"/> <span style={{fontSize:12,color:'#777382'}}><Star size={12}/>4.98 rating · 124 jobs</span></div>
          <div style={{marginTop:12}}><VerificationChecks nin email/></div>
        </article>
        <article className="panel"><div className="panel-heading"><div><h2>Portfolio</h2><p>Showcase your work</p></div></div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {['Project A','Project B','Project C','Project D'].map(p => <div key={p} style={{height:90,borderRadius:10,background:'#e0f2f1',display:'grid',placeItems:'center',color:'#008080',fontSize:12,fontWeight:650}}>{p}</div>)}
          </div>
          <button className="button button-outline button-small" style={{marginTop:12}} onClick={() => setAddOpen(true)}><Wrench/>Add new work</button>
        </article>
      </div>
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add new work">
        <div style={{ display: 'grid', gap: 12 }}>
          <div><label className="auth-label">Project title</label><input className="auth-input" value={workTitle} onChange={e => setWorkTitle(e.target.value)} placeholder="e.g. Kitchen cabinet install" /></div>
          <div><label className="auth-label">Description</label><textarea className="auth-input" style={{ height: 90, padding: 12, resize: 'vertical' }} placeholder="Describe the work..." /></div>
          <div className="modal-actions">
            <button className="button button-outline button-small" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="button button-primary button-small" onClick={() => { setAddOpen(false); setSaved(true); setTimeout(() => setSaved(false), 2000); setWorkTitle('') }}>Save work</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
