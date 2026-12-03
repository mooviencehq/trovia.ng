'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Download, MoreHorizontal, Wallet } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const payouts = [
  ['#PAY-301','Install kitchen cabinets','Tunde Adebayo','₦180,000','Released','Today'],
  ['#PAY-302','Fix leaking bathroom pipe','Adeola Home','₦65,000','Escrow held','Today'],
  ['#PAY-303','Electrical socket repair','Mariam Bello','₦28,000','Released','Yesterday'],
  ['#PAY-304','Replace kitchen tiles','Urban Wood','₦95,000','Released','Jun 12'],
  ['#PAY-305','Paint 2-bedroom flat','Chinedu O.','₦145,000','Awaiting','Jun 11'],
]

export default function ArtisanEarnings() {
  const router = useRouter()
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Earnings</div><h1>Your earnings</h1><p>Track payouts and pending funds.</p></div><button className="button button-outline button-small" onClick={() => setNotice('Export started')}><Download/>Export</button></div>
      <div className="metrics-grid" style={{marginBottom:16}}>
        {[['This month','₦425k','+18% vs last month'],['Pending escrow','₦210,000','2 jobs'],['Total earned','₦3.2m','All time'],['Withdrawn','₦2.78m','Available now']].map(([l,v,c]) => <article className="metric-card" key={l}><div className="metric-top"><span>{l}</span><span className="metric-icon metric-money"><Wallet/></span></div><div className="metric-value">{v}</div><div className="metric-change">{c}</div></article>)}
      </div>
      <article className="panel table-panel">
        <div className="table-tools"><span style={{fontSize:12,fontWeight:650}}>Recent payouts</span></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB</th><th>CLIENT</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{payouts.map((p,i) => <tr key={p[0]}><td className="reference-cell">{p[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{p[1].slice(0,1)}</span><b>{p[1]}</b></span></td><td>{p[2]}</td><td className="amount-cell">{p[3]}</td><td><span className={`status-pill ${p[4]==='Released'?'status-done':p[4]==='Escrow held'?'status-progress':'status-open'}`}><i/>{p[4]}</span></td><td className="date-cell">{p[5]}</td><td><button className="row-action" onClick={() => setSelected(p)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Payout details" headers={['Reference','Job','Client','Amount','Status','Date']} row={selected} actions={[{label:'View receipt',onClick:()=>{},variant:'primary'},{label:'Withdraw',onClick:()=>{},variant:'outline'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
      </article>
    </div>
  )
}
