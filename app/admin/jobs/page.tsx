'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ClipboardList, Filter, MapPin, MoreHorizontal, Plus, Search } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const jobs = [
  ['#JOB-1048','Kitchen cabinet installation','Client: Tunde Adebayo','Lagos','Open','₦180,000','12 apps'],
  ['#JOB-1044','Bathroom plumbing repair','Client: Adeola Home','Abuja','In progress','₦65,000','1 pro'],
  ['#JOB-1039','Living room deep clean','Client: Mariam Bello','Ibadan','Completed','₦35,000','—'],
  ['#JOB-1036','Electrical rewiring','Client: BrightSpark','PH','In progress','₦240,000','2 pros'],
  ['#JOB-1032','Garden landscaping','Client: Urban Wood','Lagos','Open','₦90,000','8 apps'],
  ['#JOB-1028','Paint 2-bedroom flat','Client: Chinedu O.','Lagos','Completed','₦145,000','—'],
]

export default function AdminJobs() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = jobs.filter(j => j.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Job listings</div><h1>All jobs</h1><p>Monitor every job posted across the platform.</p></div><button className="button button-primary" onClick={() => router.push('/admin/jobs')}><Plus/>Post a job</button></div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search jobs..." aria-label="Search jobs"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB TITLE</th><th>CLIENT</th><th>LOCATION</th><th>STATUS</th><th>BUDGET</th><th>APPS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((j,i) => <tr key={j[0]}><td className="reference-cell">{j[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{j[1].slice(0,1)}</span><b>{j[1]}</b></span></td><td>{j[2]}</td><td><MapPin size={12}/>{j[3]}</td><td><span className={`status-pill ${j[4]==='Completed'?'status-done':j[4]==='In progress'?'status-progress':j[4]==='Open'?'status-open':'status-alert'}`}><i/>{j[4]}</span></td><td className="amount-cell">{j[5]}</td><td>{j[6]}</td><td><button className="row-action" onClick={() => setSelected(j)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Job details" headers={['Reference','Title','Client','Location','Status','Budget','Apps']} row={selected} actions={[{label:'View job',onClick:()=>{},variant:'primary'},{label:'Close listing',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {jobs.length} jobs</span></div>
      </article>
    </div>
  )
}
