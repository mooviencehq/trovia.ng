'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { RowModal } from '@/components/row-modal'
import { Activity, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ClipboardList, Filter, MoreHorizontal, Plus, Search, Users, Wallet } from 'lucide-react'

const graphData = [{name:'Mon',jobs:2},{name:'Tue',jobs:4},{name:'Wed',jobs:3},{name:'Thu',jobs:6},{name:'Fri',jobs:5},{name:'Sat',jobs:8},{name:'Sun',jobs:4}]
const metrics = [['Profile views','284','+18% this week','views'],['New requests','08','3 urgent','users'],['Jobs completed','32','This month','check'],['Your earnings','₦425k','This month','money']]
const rows = [['#REQ-608','Install kitchen cabinets','New request','₦180,000','2 hours ago'],['#REQ-604','Fix leaking bathroom pipe','In progress','₦65,000','Today, 9:30 AM'],['#REQ-599','Electrical socket repair','Completed','₦28,000','Yesterday'],['#REQ-592','Replace kitchen tiles','Completed','₦95,000','Jun 12'],['#REQ-587','Paint 2-bedroom flat','Awaiting reply','₦145,000','Jun 11']]

export default function ArtisanOverview() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = rows.filter(r => r.join(' ').toLowerCase().includes(query.toLowerCase()))
  const icon = (k: string) => k === 'users' ? <Users/> : k === 'jobs' ? <BriefcaseBusiness/> : k === 'money' ? <Wallet/> : k === 'check' ? <Check/> : k === 'views' ? <Activity/> : <Activity/>
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line"><CalendarDays/> Monday, June 16, 2025</div><h1>Your work, at a glance</h1><p>You’re building something good. Keep it going.</p></div><button className="button button-primary" onClick={() => router.push('/dashboard/find-work')}><Search/>Browse new jobs</button></div>
      <div className="metrics-grid">{metrics.map(([label,value,change,key]) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${key}`}>{icon(key)}</span></div><div className="metric-value">{value}</div><div className="metric-change"><ArrowUpRight/>{change}</div></article>)}</div>
      <div className="dashboard-panels">
        <article className="panel chart-panel"><div className="panel-heading"><div><h2>Activity overview</h2><p>Track your activity across the week</p></div><button className="select-period" onClick={() => setNotice('Period changed')}>This week <ChevronDown/></button></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={graphData} margin={{top:12,right:4,left:-22,bottom:0}}><defs><linearGradient id="jobFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#26a69a" stopOpacity={0.18}/><stop offset="95%" stopColor="#26a69a" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#eeeaf5" vertical={false}/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill:'#9993a3',fontSize:12}} dy={12}/><Tooltip contentStyle={{borderRadius:12,border:'1px solid #eeeaf5',fontFamily:'inherit'}}/><Area type="monotone" dataKey="jobs" stroke="#26a69a" strokeWidth={2.5} fill="url(#jobFill)"/></AreaChart></ResponsiveContainer></div></article>
        <article className="panel activity-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Pick up where you left off</p></div></div><div className="quick-actions">{[['Review requests','3 need a reply',ClipboardList,'/dashboard/my-jobs'],['Update availability','Let clients know',CalendarDays,'/dashboard/profile'],['View earnings','See your payouts',Wallet,'/dashboard/earnings']].map(([title,desc,Icon,href]:any) => <button key={title} onClick={() => router.push(href)}><span className="quick-icon"><Icon/></span><span><b>{title}</b><small>{desc}</small></span><ArrowRight/></button>)}</div></article>
      </div>
      <article className="panel table-panel">
        <div className="panel-heading table-heading"><div><h2>Recent requests</h2><p>Keep an eye on what needs your attention</p></div><button className="button button-outline button-small" onClick={() => router.push('/dashboard/my-jobs')}>View all <ArrowRight/></button></div>
        <div className="table-tools"><label className="search-field"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search activity..." aria-label="Search activity"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB TITLE</th><th>STATUS</th><th>AMOUNT</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((row,i) => <tr key={row[0]}><td className="reference-cell">{row[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{(row[1] as string).slice(0,1)}</span><b>{row[1]}</b></span></td><td><span className={`status-pill ${row[2].includes('Completed')?'status-done':row[2].includes('progress')?'status-progress':row[2].includes('Awaiting')?'status-open':'status-open'}`}><i/>{row[2]}</span></td><td className="amount-cell">{row[3]}</td><td className="date-cell">{row[4]}</td><td><button className="row-action" onClick={() => setSelected(row)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
        <RowModal open={!!selected} onClose={() => setSelected(null)} title="Request details" headers={['Reference','Job title','Status','Amount','Date']} row={selected} actions={[{label:'Accept',onClick:()=>{},variant:'primary'},{label:'Decline',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
        {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {rows.length} results</span></div>
      </article>
    </div>
  )
}
