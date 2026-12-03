'use client'
import { ArrowRight, BarChart3, Download, FileText, Users } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RowModal } from '@/components/row-modal'

const reports = [
  ['Platform growth report','Monthly active users, signups and retention','Jun 2025','Ready'],
  ['Revenue & GMV report','Transactions, escrow and fees breakdown','Jun 2025','Ready'],
  ['Artisan performance','Top pros, ratings and completion rates','May 2025','Ready'],
  ['Dispute resolution report','Resolution times and outcomes','May 2025','Processing'],
  ['Geographic distribution','Users and jobs by city','Apr 2025','Ready'],
]

export default function AdminReports() {
  const router = useRouter()
  const [selected, setSelected] = useState<string[] | null>(null)
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Reports</div><h1>Platform reports</h1><p>Insights and analytics to guide decisions.</p></div><button className="button button-primary" onClick={() => router.push('/admin/reports')}><FileText/>Generate report</button></div>
      <div className="dashboard-panels">
        <article className="panel chart-panel"><div className="panel-heading"><div><h2>User growth</h2><p>Signups over the last 6 months</p></div></div><div style={{padding:16,color:'#777382',fontSize:13}}>+12.8% growth · 24,891 total users · 1,204 new this month</div></article>
        <article className="panel activity-panel"><div className="panel-heading"><div><h2>Quick exports</h2><p>Download common datasets</p></div></div><div className="quick-actions">{[['Export users CSV','All registered users',Download],['Export transactions','Payments & payouts',Download],['Export jobs','All job listings',Download]].map(([t,d,Icon]:any)=><button key={t} onClick={() => router.push('/admin/reports')}><span className="quick-icon"><Icon/></span><span><b>{t}</b><small>{d}</small></span><ArrowRight/></button>)}</div></article>
      </div>
      <article className="panel table-panel" style={{marginTop:16}}>
        <div className="table-tools"><span style={{fontSize:12,fontWeight:650}}>Available reports</span></div>
        <div className="responsive-table"><table><thead><tr><th>REPORT</th><th>DESCRIPTION</th><th>PERIOD</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{reports.map((r,i) => <tr key={r[0]}><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{r[0].slice(0,1)}</span><b>{r[0]}</b></span></td><td>{r[1]}</td><td className="date-cell">{r[2]}</td><td><span className={`status-pill ${r[3]==='Ready'?'status-done':'status-progress'}`}><i/>{r[3]}</span></td><td><button className="row-action" onClick={() => setSelected(r)}><Download/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Report details" headers={['Report','Description','Period','Status']} row={selected} actions={[{label:'Download',onClick:()=>{},variant:'primary'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      </article>
    </div>
  )
}
