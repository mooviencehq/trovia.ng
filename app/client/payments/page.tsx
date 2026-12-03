'use client'
import { useState } from 'react'
import { ArrowRight, Download, MoreHorizontal, Wallet } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const payments = [
  ['#PAY-201','Kitchen cabinet installation','Chinedu Okafor','₦180,000','Escrow held','Today'],
  ['#PAY-202','Bathroom plumbing repair','BrightSpark Electrical','₦65,000','Released','Yesterday'],
  ['#PAY-203','Living room deep clean','Mariam Bello','₦35,000','Released','Jun 12'],
  ['#PAY-204','Electrical rewiring','Urban Woodworks','₦240,000','Escrow held','Jun 11'],
  ['#PAY-205','Garden landscaping','Kunle Adeyemi','₦90,000','Refunded','Jun 10'],
]

export default function ClientPayments() {
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Payments</div><h1>Payments & escrow</h1><p>Track your spending and escrowed funds.</p></div></div>
      <div className="metrics-grid" style={{marginBottom:16}}>
        {[['Total spent','₦2.48m','Across all jobs'],['Escrow held','₦420,000','2 active jobs'],['Released','₦2.06m','This year'],['Refunded','₦90,000','1 job']].map(([l,v,c]) => <article className="metric-card" key={l}><div className="metric-top"><span>{l}</span><span className="metric-icon metric-money"><Wallet/></span></div><div className="metric-value">{v}</div><div className="metric-change">{c}</div></article>)}
      </div>
      <article className="panel table-panel">
        <div className="table-tools"><span style={{fontSize:12,fontWeight:650}}>Recent payments</span><button className="button button-outline button-small" onClick={() => setNotice('Export started')}><Download/>Export</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>JOB</th><th>ARTISAN</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{payments.map((p,i) => <tr key={p[0]}><td className="reference-cell">{p[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{p[1].slice(0,1)}</span><b>{p[1]}</b></span></td><td>{p[2]}</td><td className="amount-cell">{p[3]}</td><td><span className={`status-pill ${p[4]==='Released'?'status-done':p[4]==='Escrow held'?'status-progress':'status-alert'}`}><i/>{p[4]}</span></td><td className="date-cell">{p[5]}</td><td><button className="row-action" onClick={() => setSelected(p)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Payment details" headers={['Reference','Job','Artisan','Amount','Status','Date']} row={selected} actions={[{label:'View receipt',onClick:()=>{},variant:'primary'},{label:'Refund',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
      </article>
    </div>
  )
}
