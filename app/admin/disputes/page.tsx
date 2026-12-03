'use client'
import { useState } from 'react'
import { AlertTriangle, ArrowRight, Filter, MoreHorizontal, Search, Shield } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const disputes = [
  ['#DSP-101','SwiftFix Mechanics','Client: Tunde Adebayo','Job #HL-2837','₦68,500','Open','Jun 12'],
  ['#DSP-102','Mariam’s Cleaning Co.','Client: Adeola Home','Job #HL-2830','₦35,000','Under review','Jun 10'],
  ['#DSP-103','Urban Woodworks','Client: BrightSpark','Job #HL-2822','₦240,000','Resolved','Jun 8'],
  ['#DSP-104','Adeola Plumbing Co.','Client: Chinedu O.','Job #HL-2815','₦85,000','Open','Jun 5'],
]

export default function AdminDisputes() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = disputes.filter(d => d.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Disputes</div><h1>Disputes to review</h1><p>Resolve conflicts between clients and artisans fairly.</p></div></div>
      <div className="metrics-grid" style={{marginBottom:16}}>
        {[['Open disputes','08','Needs attention'],['Under review','03','In progress'],['Resolved this month','14','+6'],['Avg resolution','2.3 days','—']].map(([l,v,c]) => <article className="metric-card" key={l}><div className="metric-top"><span>{l}</span><span className="metric-icon metric-alert"><Shield/></span></div><div className="metric-value">{v}</div><div className="metric-change">{c}</div></article>)}
      </div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search disputes..." aria-label="Search disputes"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>ARTISAN</th><th>CLIENT</th><th>JOB</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((d,i) => <tr key={d[0]}><td className="reference-cell">{d[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{d[1].slice(0,1)}</span><b>{d[1]}</b></span></td><td>{d[2]}</td><td>{d[3]}</td><td className="amount-cell">{d[4]}</td><td><span className={`status-pill ${d[5]==='Resolved'?'status-done':d[5]==='Under review'?'status-progress':'status-alert'}`}><i/>{d[5]}</span></td><td className="date-cell">{d[6]}</td><td><button className="row-action" onClick={() => setSelected(d)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Dispute details" headers={['Reference','Artisan','Client','Job','Amount','Status','Date']} row={selected} actions={[{label:'Resolve',onClick:()=>{},variant:'primary'},{label:'Escalate',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      </article>
      <article className="panel" style={{marginTop:16}}>
        <div className="panel-heading"><div><h2>Recent dispute activity</h2><p>Latest updates from the resolution team</p></div></div>
        <div className="quick-actions">{[['#DSP-101 opened','SwiftFix Mechanics vs Tunde Adebayo',AlertTriangle],['#DSP-102 under review','Evidence submitted by both parties',Shield],['#DSP-103 resolved','Funds released to artisan',ArrowRight]].map(([t,d,Icon]:any)=><button key={t} onClick={() => setNotice(t)}><span className="quick-icon"><Icon/></span><span><b>{t}</b><small>{d}</small></span><ArrowRight/></button>)}</div>
      </article>
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
    </div>
  )
}
