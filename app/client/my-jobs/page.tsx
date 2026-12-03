'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, CalendarDays, ClipboardList, Filter, MapPin, MoreHorizontal, Plus, Search } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const jobs = [
  ['#JOB-1048','Kitchen cabinet installation','Applications open','₦180,000','Today','12 apps'],
  ['#JOB-1044','Bathroom plumbing repair','In progress','₦65,000','Yesterday','1 pro'],
  ['#JOB-1039','Living room deep clean','Completed','₦35,000','Jun 12','—'],
  ['#JOB-1036','Electrical rewiring','In progress','₦240,000','Jun 11','2 pros'],
  ['#JOB-1032','Garden landscaping','Applications open','₦90,000','Jun 10','8 apps'],
  ['#JOB-1028','Paint 2-bedroom flat','Completed','₦145,000','Jun 8','—'],
]

export default function ClientMyJobs() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = jobs.filter(j => j.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">My jobs</div><h1>Your job postings</h1><p>Track and manage all the jobs you’ve posted.</p></div><button className="button button-primary" onClick={() => router.push('/client/my-jobs')}><Plus/>Post a new job</button></div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search jobs..." aria-label="Search jobs"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB TITLE</th><th>STATUS</th><th>BUDGET</th><th>POSTED</th><th>APPS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((j,i) => <tr key={j[0]}><td className="reference-cell">{j[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{j[1].slice(0,1)}</span><b>{j[1]}</b></span></td><td><span className={`status-pill ${j[2]==='Completed'?'status-done':j[2]==='In progress'?'status-progress':'status-open'}`}><i/>{j[2]}</span></td><td className="amount-cell">{j[3]}</td><td className="date-cell">{j[4]}</td><td>{j[5]}</td><td><button className="row-action" onClick={() => setSelected(j)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Job details" headers={['Reference','Job title','Status','Budget','Posted','Apps']} row={selected} actions={[{label:'View applications',onClick:()=>{},variant:'primary'},{label:'Edit',onClick:()=>{},variant:'outline'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
      </article>
    </div>
  )
}
