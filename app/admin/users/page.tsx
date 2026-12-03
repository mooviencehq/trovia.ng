'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Filter, MoreHorizontal, Plus, Search, ShieldCheck, Star, Users } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const users = [
  ['U-1001','Amara Okafor','Platform admin','Lagos','Active','Jan 2024'],
  ['U-1002','Tunde Adebayo','Client','Abuja','Active','Mar 2024'],
  ['U-1003','Chinedu Okafor','Artisan · Electrician','Lagos','Verified','Feb 2024'],
  ['U-1004','Mariam Bello','Artisan · Cleaner','Ibadan','Pending','Apr 2024'],
  ['U-1005','BrightSpark Electrical','Artisan · Electrical','Port Harcourt','Verified','May 2024'],
  ['U-1006','Urban Woodworks','Artisan · Carpentry','Lagos','Suspended','Jun 2024'],
]

export default function AdminUsers() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = users.filter(u => u.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">User directory</div><h1>Users & pros</h1><p>Manage everyone on the platform — clients, artisans and admins.</p></div><button className="button button-primary" onClick={() => router.push('/admin/users')}><Plus/>Invite user</button></div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search users..." aria-label="Search users"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>ID</th><th>NAME</th><th>ROLE</th><th>LOCATION</th><th>STATUS</th><th>JOINED</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((u,i) => <tr key={u[0]}><td className="reference-cell">{u[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{u[1].slice(0,1)}</span><b>{u[1]}</b></span></td><td>{u[2]}</td><td>{u[3]}</td><td><span className={`status-pill ${u[4]==='Verified'?'status-done':u[4]==='Active'?'status-progress':u[4]==='Suspended'?'status-alert':'status-open'}`}><i/>{u[4]}</span></td><td className="date-cell">{u[5]}</td><td><button className="row-action" onClick={() => setSelected(u)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="User details" headers={['ID','Name','Role','Location','Status','Joined']} row={selected} actions={[{label:'View profile',onClick:()=>{},variant:'primary'},{label:'Suspend',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {users.length} users</span></div>
      </article>
      <div className="dashboard-panels" style={{marginTop:16}}>
        <article className="panel"><div className="panel-heading"><div><h2>Verification queue</h2><p>Artisans awaiting review</p></div></div><div className="quick-actions">{[['Mariam Bello','Cleaner · Ibadan',ShieldCheck],['Kunle Adeyemi','Plumber · Lagos',ShieldCheck],['Sade Williams','Painter · Abuja',ShieldCheck]].map(([n,d,Icon]:any)=><button key={n} onClick={() => router.push('/admin/users')}><span className="quick-icon"><Icon/></span><span><b>{n}</b><small>{d}</small></span><ArrowRight/></button>)}</div></article>
        <article className="panel"><div className="panel-heading"><div><h2>Top rated pros</h2><p>This month</p></div></div><div className="quick-actions">{[['Chinedu Okafor','4.98 ★','Electrician',Star],['BrightSpark Electrical','4.92 ★','Electrical',Star],['Urban Woodworks','4.85 ★','Carpentry',Star]].map(([n,d,r,Icon]:any)=><button key={n} onClick={() => router.push('/admin/users')}><span className="quick-icon"><Icon/></span><span><b>{n}</b><small>{r} · {d}</small></span><ArrowRight/></button>)}</div></article>
      </div>
    </div>
  )
}
