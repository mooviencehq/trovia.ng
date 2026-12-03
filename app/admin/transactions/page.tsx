'use client'
import { useState } from 'react'
import { ArrowRight, CreditCard, Filter, MoreHorizontal, Search } from 'lucide-react'
import { RowModal } from '@/components/row-modal'

const tx = [
  ['#TX-9001','Adeola Plumbing Co.','Job #HL-2841','₦85,000','Escrow released','Today, 10:42 AM'],
  ['#TX-9002','BrightSpark Electrical','Job #HL-2840','₦120,000','In escrow','Today, 9:18 AM'],
  ['#TX-9003','Mariam’s Cleaning Co.','Job #HL-2839','₦35,000','Awaiting payment','Yesterday'],
  ['#TX-9004','Urban Woodworks','Job #HL-2838','₦240,000','Escrow released','Yesterday'],
  ['#TX-9005','SwiftFix Mechanics','Job #HL-2837','₦68,500','Disputed','Jun 12'],
  ['#TX-9006','Chinedu Okafor','Withdrawal','₦425,000','Completed','Jun 10'],
]

export default function AdminTransactions() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const filtered = tx.filter(t => t.join(' ').toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Transactions</div><h1>Platform transactions</h1><p>Track payments, escrows and payouts across Trovia.</p></div></div>
      <div className="metrics-grid" style={{marginBottom:16}}>
        {[['GMV this month','₦8.42m','18.4%','money'],['Escrow held','₦1.12m','—','jobs'],['Payouts due','₦640k','12 pending','users'],['Fees collected','₦421k','+9.1%','money']].map(([l,v,c,k]) => <article className="metric-card" key={l}><div className="metric-top"><span>{l}</span><span className="metric-icon metric-money"><CreditCard/></span></div><div className="metric-value">{v}</div><div className="metric-change">{c}</div></article>)}
      </div>
      <article className="panel table-panel">
        <div className="table-tools"><label className="search-field"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search transactions..." aria-label="Search transactions"/></label><button className="filter-button" onClick={() => setNotice('Filters applied')}><Filter/> Filters</button></div>
        <div className="responsive-table"><table><thead><tr><th>REFERENCE</th><th>PARTY</th><th>JOB</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((t,i) => <tr key={t[0]}><td className="reference-cell">{t[0]}</td><td><span className="job-cell"><span className={`job-avatar job-${i%4}`}>{t[1].slice(0,1)}</span><b>{t[1]}</b></span></td><td>{t[2]}</td><td className="amount-cell">{t[3]}</td><td><span className={`status-pill ${t[4]==='Escrow released'||t[4]==='Completed'?'status-done':t[4]==='In escrow'?'status-progress':t[4]==='Disputed'?'status-alert':'status-open'}`}><i/>{t[4]}</span></td><td className="date-cell">{t[5]}</td><td><button className="row-action" onClick={() => setSelected(t)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>
      <RowModal open={!!selected} onClose={() => setSelected(null)} title="Transaction details" headers={['Reference','Party','Job','Amount','Status','Date']} row={selected} actions={[{label:'View receipt',onClick:()=>{},variant:'primary'},{label:'Refund',onClick:()=>{},variant:'danger'},{label:'Close',onClick:()=>{},variant:'outline'}]} />
      {notice && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
      </article>
    </div>
  )
}
