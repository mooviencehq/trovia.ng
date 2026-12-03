'use client'
import { useState } from 'react'
import { Building2, Check, MapPin, Save, Users } from 'lucide-react'

export default function ClientCompanyProfile() {
  const [saved, setSaved] = useState(false)
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Company profile</div><h1>Adeola Home & Co.</h1><p>Manage your company details and preferences.</p></div><button className="button button-primary" onClick={()=>setSaved(true)}><Save/>Save changes</button></div>
      {saved && <div role="status" className="toast-note">Profile saved successfully.<button onClick={()=>setSaved(false)} aria-label="Dismiss">×</button></div>}
      <div className="dashboard-panels" style={{gridTemplateColumns:'1fr 1fr'}}>
        <article className="panel"><div className="panel-heading"><div><h2>Company details</h2><p>Basic information</p></div></div>
          <div style={{display:'grid',gap:12}}>
            <div><label className="auth-label">Company name</label><input className="auth-input" defaultValue="Adeola Home & Co."/></div>
            <div><label className="auth-label">Industry</label><input className="auth-input" defaultValue="Real estate & property management"/></div>
            <div><label className="auth-label">Location</label><input className="auth-input" defaultValue="Lagos, Nigeria"/></div>
            <div><label className="auth-label">Team size</label><input className="auth-input" defaultValue="11-50"/></div>
          </div>
        </article>
        <article className="panel"><div className="panel-heading"><div><h2>Preferences</h2><p>How you hire</p></div></div>
          <div style={{display:'grid',gap:12}}>
            <div><label className="auth-label">Preferred skills</label><input className="auth-input" defaultValue="Plumbing, Electrical, Carpentry"/></div>
            <div><label className="auth-label">Budget range</label><input className="auth-input" defaultValue="₦50,000 - ₦500,000"/></div>
            <div><label className="auth-label">Service radius</label><input className="auth-input" defaultValue="25 km"/></div>
          </div>
          <div style={{marginTop:16,display:'flex',gap:8,alignItems:'center',color:'#777382',fontSize:12}}><Building2 size={14}/>Verified business · Member since Mar 2024</div>
        </article>
      </div>
    </div>
  )
}
