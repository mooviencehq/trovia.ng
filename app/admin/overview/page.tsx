'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { RowModal } from '@/components/row-modal'
import { Activity, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, Filter, MoreHorizontal, Plus, Search, Shield, Users, Wallet } from 'lucide-react'

const graphData = [{name:'Mon',jobs:12},{name:'Tue',jobs:18},{name:'Wed',jobs:14},{name:'Thu',jobs:27},{name:'Fri',jobs:21},{name:'Sat',jobs:33},{name:'Sun',jobs:29}]
const metrics = [['Total users','24,891','12.8%','users'],['Active jobs','1,284','8.2%','jobs'],['GMV this month','₦8.42m','18.4%','money'],['Disputes to review','08','Needs attention','alert']]
const rows = [['#HL-2841','Adeola Plumbing Co.','Job completed','₦85,000','Today, 10:42 AM'],['#HL-2840','BrightSpark Electrical','In progress','₦120,000','Today, 9:18 AM'],['#HL-2839','Mariam’s Cleaning Co.','Payment pending','₦35,000','Yesterday'],['#HL-2838','Urban Woodworks','Job completed','₦240,000','Yesterday'],['#HL-2837','SwiftFix Mechanics','Dispute opened','₦68,500','Jun 12']]

export default function AdminOverview() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = rows.filter(r => r.join(' ').toLowerCase().includes(query.toLowerCase()))
  const icon = (k: string) => k === 'users' ? <Users/> : k === 'jobs' ? <BriefcaseBusiness/> : k === 'money' ? <Wallet/> : k === 'alert' ? <Shield/> : k === 'check' ? <Check/> : <Activity/>
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line"><CalendarDays/> Monday, June 16, 2025</div><h1>Platform overview</h1><p>Here’s what’s happening across Trovia today.</p></div><button className="button button-primary" onClick={() => router.push('/admin/users')}><Plus/>Add new user</button></div>
      <div className="metrics-grid">{metrics.map(([label,value,change,key]) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${key}`}>{icon(key)}</span></div><div className="metric-value">{value}</div><div className="metric-change"><ArrowUpRight/>{change}</div></article>)}</div>
      <div className="dashboard-panels">
        <article className="panel chart-panel"><div className="panel-heading"><div><h2>Activity overview</h2><p>Track your activity across the week</p></div><button className="select-period" onClick={() => setNotice('Period changed')}>This week <ChevronDown/></button></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={graphData} margin={{top:12,right:4,left:-22,bottom:0}}><defs><linearGradient id="jobFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#26a69a" stopOpacity={0.18}/><stop offset="95%" stopColor="#26a69a" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#eeeaf5" vertical={false}/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill:'#9993a3',fontSize:12}} dy={12}/><Tooltip contentStyle={{borderRadius:12,border:'1px solid #eeeaf5',fontFamily:'inherit'}}/><Area type="monotone" dataKey="jobs" stroke="#26a69a" strokeWidth={2.5} fill="url(#jobFill)"/></AreaChart></ResponsiveContainer></div></article>
        <article className="panel activity-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Pick up where you left off</p></div><span className="sparkle-label"><Activity/></span></div><div className="quick-actions">{[['Review disputes','2 need your attention',Shield,'/admin/disputes'],['Manage users','View the directory',Users,'/admin/users'],['Platform reports','See your analytics',Activity,'/admin/reports']].map(([title,desc,Icon,href]:any) => <button key={title} onClick={() => router.push(href)}><span className="quick-icon"><Icon/></span><span><b>{title}</b><small>{desc}</small></span><ArrowRight/></button>)}</div></article>
      </div>
      <article className="panel table-panel">
        <div className="panel-heading table-heading"><div><h2>Recent transactions</h2><p>A snapshot of the latest platform activity</p></div><button className="button button-outline button-small" onClick={() => router.push('/admin/transactions')}>View all <ArrowRight/></button></div>
        <div className="table-tools"><label className="search-field"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search activity..." aria-label="Search activity"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>CUSTOMER</th><th>STATUS</th><th>AMOUNT</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((row,i) => <tr key={row[0]}><td className="reference-cell">{row[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{(row[1] as string).slice(0,1)}</span><b>{row[1]}</b></span></td><td><span className={`status-pill ${row[2].includes('completed')?'status-done':row[2].includes('progress')?'status-progress':row[2].includes('dispute')?'status-alert':'status-open'}`}><i/>{row[2]}</span></td><td className="amount-cell">{row[3]}</td><td className="date-cell">{row[4]}</td><td><button className="row-action" aria-label={`Actions for ${row[1]}`} onClick={() => setSelected(row)}><MoreHorizontal/></button></td></tr>)}</tbody></table>
        <RowModal open={!!selected} onClose={() => setSelected(null)} title="Transaction details" headers={['Reference','Customer','Status','Amount','Date']} row={selected} actions={[{label:'View',onClick:()=>{},variant:'primary'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
        {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}{filtered.length===0 && <div className="empty-table">No matching activity found.</div>}</div>
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {rows.length} results</span></div>
      </article>
    </div>
  )
}

