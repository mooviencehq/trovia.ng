'use client'
import { useState } from 'react'
import { MessageCircle, Search, Send } from 'lucide-react'

const threads = [
  ['Tunde Adebayo','Client · Lagos','2 unread','1 hour ago','Can you start Monday 10 AM?'],
  ['Adeola Home & Co.','Client','—','Yesterday','Quote approved, proceed.'],
  ['Mariam Bello','Client','1 unread','Jun 12','Please bring cleaning supplies.'],
]

export default function ArtisanMessages() {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const [activeThread, setActiveThread] = useState('Tunde Adebayo')
  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Messages</div><h1>Your conversations</h1><p>Chat with clients about jobs.</p></div></div>
      <div className="dashboard-panels" style={{gridTemplateColumns:'1fr 1.6fr'}}>
        <article className="panel" style={{padding:0}}>
          <div style={{padding:12,borderBottom:'1px solid var(--line)'}}><label className="search-field" style={{maxWidth:'100%'}}><Search/><input placeholder="Search messages..." aria-label="Search messages"/></label></div>
          <div style={{display:'grid'}}>{threads.map(([name,role,unread,time,preview]) => (
            <button key={name} onClick={() => setActiveThread(name)} style={{textAlign:'left',padding:14,border:0,borderBottom:'1px solid var(--line)',background: activeThread===name ? '#e0f2f1' : 'transparent',display:'grid',gap:4}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><b style={{fontSize:12}}>{name}</b><small style={{color:'#9993a3',fontSize:10}}>{time}</small></div>
              <small style={{color:'#777382',fontSize:10}}>{role}</small>
              <span style={{fontSize:11,color:'#514b5b'}}>{preview}</span>
              {unread!=='—' && <span style={{width:'fit-content',fontSize:9,background:'#26a69a',color:'#fff',borderRadius:9,padding:'1px 6px'}}>{unread}</span>}
            </button>
          ))}</div>
        </article>
        <article className="panel" style={{display:'flex',flexDirection:'column',minHeight:420}}>
          <div style={{paddingBottom:12,borderBottom:'1px solid var(--line)'}}><b style={{fontSize:13}}>Tunde Adebayo</b><small style={{display:'block',color:'#777382',fontSize:11}}>Client · Lagos</small></div>
          <div style={{flex:1,padding:16,display:'grid',gap:10,alignContent:'start'}}>
            <div style={{justifySelf:'start',background:'#e0f2f1',padding:'8px 12px',borderRadius:12,maxWidth:'70%',fontSize:12}}>Hi Chinedu, can you start Monday 10 AM?</div>
            <div style={{justifySelf:'end',background:'#008080',color:'#fff',padding:'8px 12px',borderRadius:12,maxWidth:'70%',fontSize:12}}>Yes, I’ll be there. Sending material list.</div>
          </div>
          <div style={{display:'flex',gap:8,paddingTop:12,borderTop:'1px solid var(--line)'}}>
            <input className="auth-input" placeholder="Type a message..." aria-label="Message input" style={{flex:1}} value={text} onChange={e=>setText(e.target.value)}/>
            <button className="button button-primary" style={{minHeight:43,padding:'0 16px'}} onClick={() => { if(text.trim()){ setSent(true); setText(''); setTimeout(()=>setSent(false),2000) } }}><Send/></button>
          </div>
        </article>
      </div>
      {sent && <div role="status" className="toast-note" style={{position:'fixed',top:70,right:20,zIndex:50}}>Message sent.</div>}
    </div>
  )
}
