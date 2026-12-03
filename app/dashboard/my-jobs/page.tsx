'use client'
import { useState } from 'react'
import { ArrowRight, ClipboardList, Filter, MoreHorizontal, Search } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const jobs = [
  ['#REQ-608','Install kitchen cabinets','New request','₦180,000','2 hours ago'],
  ['#REQ-604','Fix leaking bathroom pipe','In progress','₦65,000','Today, 9:30 AM'],
  ['#REQ-599','Electrical socket repair','Completed','₦28,000','Yesterday'],
  ['#REQ-592','Replace kitchen tiles','Completed','₦95,000','Jun 12'],
  ['#REQ-587','Paint 2-bedroom flat','Awaiting reply','₦145,000','Jun 11'],
]

export default function ArtisanMyJobs() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = jobs.filter(j => j.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">My jobs</div><h1>Your job pipeline</h1><p>Track requests, in-progress and completed jobs.</p></div></div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search jobs..." aria-label="Search jobs"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB TITLE</th><th>STATUS</th><th>AMOUNT</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((j,i) => <tr key={j[0]}><td className="reference-cell">{j[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{j[1].slice(0,1)}</span><b>{j[1]}</b></span></td><td><span className={`status-pill ${j[2]==='Completed'?'status-done':j[2]==='In progress'?'status-progress':j[2]==='Awaiting reply'?'status-open':'status-open'}`}><i/>{j[2]}</span></td><td className="amount-cell">{j[3]}</td><td className="date-cell">{j[4]}</td><td><button className="row-action" onClick={() => setSelected(j)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Job details" headers={['Reference','Job title','Status','Amount','Date']} row={selected} actions={[{label:'View',onClick:()=>{},variant:'primary'},{label:'Message client',onClick:()=>{},variant:'outline'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
      </article>
    </div>
  )
}
