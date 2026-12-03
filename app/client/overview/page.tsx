'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { RowModal } from '@/components/row-modal'
import { Activity, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ClipboardList, Filter, MoreHorizontal, Plus, Search, Users, Wallet } from 'lucide-react'

const graphData = [{name:'Mon',jobs:3},{name:'Tue',jobs:5},{name:'Wed',jobs:2},{name:'Thu',jobs:7},{name:'Fri',jobs:4},{name:'Sat',jobs:6},{name:'Sun',jobs:5}]
const metrics = [['Active jobs','12','3 new this week','jobs'],['Applications','48','12 need review','users'],['Completed jobs','86','This year','check'],['Total spent','₦2.48m','Across all jobs','money']]
const rows = [['#JOB-1048','Kitchen cabinet installation','Applications open','₦180,000','Today'],['#JOB-1044','Bathroom plumbing repair','In progress','₦65,000','Yesterday'],['#JOB-1039','Living room deep clean','Completed','₦35,000','Jun 12'],['#JOB-1036','Electrical rewiring','In progress','₦240,000','Jun 11'],['#JOB-1032','Garden landscaping','Applications open','₦90,000','Jun 10']]

export default function ClientOverview() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = rows.filter(r => r.join(' ').toLowerCase().includes(query.toLowerCase()))
  const icon = (k: string) => k === 'users' ? <Users/> : k === 'jobs' ? <BriefcaseBusiness/> : k === 'money' ? <Wallet/> : k === 'check' ? <Check/> : <Activity/>
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line"><CalendarDays/> Monday, June 16, 2025</div><h1>Good morning, Tunde</h1><p>Here’s the latest on your projects and local pros.</p></div><button className="button button-primary" onClick={() => router.push('/client/my-jobs')}><Plus/>Post a job</button></div>
      <div className="metrics-grid">{metrics.map(([label,value,change,key]) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${key}`}>{icon(key)}</span></div><div className="metric-value">{value}</div><div className="metric-change"><ArrowUpRight/>{change}</div></article>)}</div>
      <div className="dashboard-panels">
        <article className="panel chart-panel"><div className="panel-heading"><div><h2>Activity overview</h2><p>Track your activity across the week</p></div><button className="select-period" onClick={() => setNotice('Period changed')}>This week <ChevronDown/></button></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={graphData} margin={{top:12,right:4,left:-22,bottom:0}}><defs><linearGradient id="jobFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#26a69a" stopOpacity={0.18}/><stop offset="95%" stopColor="#26a69a" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#eeeaf5" vertical={false}/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill:'#9993a3',fontSize:12}} dy={12}/><Tooltip contentStyle={{borderRadius:12,border:'1px solid #eeeaf5',fontFamily:'inherit'}}/><Area type="monotone" dataKey="jobs" stroke="#26a69a" strokeWidth={2.5} fill="url(#jobFill)"/></AreaChart></ResponsiveContainer></div></article>
        <article className="panel activity-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Pick up where you left off</p></div></div><div className="quick-actions">{[['Review applications','12 new to review',Users,'/client/my-jobs'],['Post a new job','Find your next pro',Plus,'/client/my-jobs'],['View messages','3 unread messages',ClipboardList,'/client/messages']].map(([title,desc,Icon,href]:any) => <button key={title} onClick={() => router.push(href)}><span className="quick-icon"><Icon/></span><span><b>{title}</b><small>{desc}</small></span><ArrowRight/></button>)}</div></article>
      </div>
      <article className="panel table-panel">
        <div className="panel-heading table-heading"><div><h2>Your latest jobs</h2><p>Keep an eye on what needs your attention</p></div><button className="button button-outline button-small" onClick={() => router.push('/client/my-jobs')}>View all <ArrowRight/></button></div>
        <div className="table-tools"><label className="search-field"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search activity..." aria-label="Search activity"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB TITLE</th><th>STATUS</th><th>BUDGET</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((row,i) => <tr key={row[0]}><td className="reference-cell">{row[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{(row[1] as string).slice(0,1)}</span><b>{row[1]}</b></span></td><td><span className={`status-pill ${row[2].includes('Completed')?'status-done':row[2].includes('progress')?'status-progress':row[2].includes('Applications')?'status-open':'status-open'}`}><i/>{row[2]}</span></td><td className="amount-cell">{row[3]}</td><td className="date-cell">{row[4]}</td><td><button className="row-action" onClick={() => setSelected(row)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
        <RowModal open={!!selected} onClose={() => setSelected(null)} title="Job details" headers={['Reference','Job title','Status','Budget','Date']} row={selected} actions={[{label:'View job',onClick:()=>{},variant:'primary'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
        {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {rows.length} results</span></div>
      </article>
    </div>
  )
}
