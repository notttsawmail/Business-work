'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AuthGate } from '@/components/auth-gate';
import { Header } from '@/components/header';
import { Tile } from '@/components/tile';
import { RegisterHeader } from '@/components/register-header';
import { addEntryToBalances, sumBalances } from '@/lib/balances';
import { formatNpr } from '@/lib/money';
import { adToBs, addBsMonths, bsMonthKey, bsToAdIso, daysInBsMonth, formatBsDate, formatBsMonth, formatEnglishShortDate, parseBsMonth } from '@/lib/nepali-date';
import type { RegisterEntry, RegisterFile } from '@/lib/types';

function MonthPage(){
  const {month}=useParams<{month:string}>();
  const bsMonth=parseBsMonth(month)||adToBs(`${month}-01`);
  const previous=bsMonthKey(addBsMonths(bsMonth,-1)),next=bsMonthKey(addBsMonths(bsMonth,1));
  const start=bsToAdIso({...bsMonth,day:1}),end=bsToAdIso({...bsMonth,day:daysInBsMonth(bsMonth.year,bsMonth.month)});
  const [entries,setEntries]=useState<RegisterEntry[]>([]);
  const [files,setFiles]=useState<RegisterFile[]>([]);
  const [view,setView]=useState<RegisterFile|null>(null);
  const [loading,setLoading]=useState(true);
  const load=useCallback(()=>{setLoading(true);fetch(`/api/month?from=${start}&to=${end}`).then(r=>r.json()).then(d=>{setEntries(d.entries||[]);setFiles(d.files||[])}).finally(()=>setLoading(false));},[start,end]);
  useEffect(()=>{load()},[load]);
  const totals=entries.reduce((a,e)=>({expenses:a.expenses+e.amountPaisa,sales:a.sales+e.salePaisa,mobile:a.mobile+e.mobilePaisa,cashExpense:a.cashExpense+(e.cashExpensePaisa||0),mobileExpense:a.mobileExpense+(e.mobileExpensePaisa||0)}),{expenses:0,sales:0,mobile:0,cashExpense:0,mobileExpense:0});
  const balances=sumBalances(entries);
  let running={cash:0,mobile:0};
  const rows=entries.map(entry=>({entry,balances:(running=addEntryToBalances(running,entry))}));
  return <div className="app">
    <Header title="महिना पाना (Month sheet)" subtitle={`${formatBsMonth(bsMonth)} · ${start} to ${end}`} month={bsMonthKey(bsMonth)} active="month"/>
    <div className="totals"><Tile label="खर्च (Expenses) this month" value={totals.expenses}/><Tile label="बिक्री (Total sales) this month" value={totals.sales}/><Tile label="नगद खर्च (Cash expense) this month" value={totals.cashExpense}/><Tile label="मोबाइल खर्च (Mobile expense) this month" value={totals.mobileExpense}/><Tile label="नगद बाँकी (Cash balance)" value={balances.cash}/><Tile label="मोबाइल बाँकी (Mobile balance)" value={balances.mobile}/></div>
    <section className="sheet">
      <div className="top"><div className="month-sheet-nav"><Link className="btn" href={`/month/${previous}`}>‹ Previous month</Link><div style={{fontWeight:500}}>महिना: {formatBsMonth(bsMonth)} <span className="muted">({start} to {end})</span></div><Link className="btn" href={`/month/${next}`}>Next month ›</Link></div><div className="actions"><button className="btn" onClick={()=>window.print()}>Print / Save PDF</button><button className="btn btn-green" onClick={()=>window.location.assign(`/api/month/export?from=${start}&to=${end}`)}>Export Excel</button>{loading&&<span className="saving">Loading…</span>}</div></div>
      <div className="register-explanation">Each row shows its own mobile receipts minus mobile expenses. The Total row shows the monthly mobile balance. Cash balance is running from the start of the month. Select a date to open its register. Expenses without a cash or mobile split are not deducted.</div>
      <div className="table-wrap"><div className="register register-payments"><RegisterHeader monthSheet/>
        {rows.map(({entry:e,balances:b})=><div className="register-row" key={e.id}>
          <Link className="row-date date-pair month-date-link" href={`/day/${e.recordDate}`} aria-label={`Open register for ${formatBsDate(adToBs(e.recordDate))}`}><span>{formatBsDate(adToBs(e.recordDate)).replace(/ \S+$/, '')}</span><small>{formatEnglishShortDate(e.recordDate)}</small></Link>
          <div className="row-date">{e.description}</div><div className="row-date">{e.quantity}</div><div className="row-date number">{formatNpr(e.amountPaisa)}</div>
          <div className="row-date number">{formatNpr(e.cashExpensePaisa||0)}</div><div className="row-date number">{formatNpr(e.mobileExpensePaisa||0)}</div>
          <div className="row-date number">{formatNpr(e.salePaisa)}</div><div className="running">{formatNpr(e.salePaisa-e.mobilePaisa)}</div><div className="row-date number">{formatNpr(e.mobilePaisa)}</div>
          <div className="running">{formatNpr(b.cash)}</div><div className="running">{formatNpr(e.mobilePaisa-(e.mobileExpensePaisa||0))}</div><div className="row-date">{e.remarks}</div><div className="row-date"/>
        </div>)}
        {!rows.length&&<div className="row-date muted">No entries this month.</div>}
        <div className="register-total"><div className="total-cell total-label">जम्मा (Total)</div>
          <div className="total-cell number">{formatNpr(totals.expenses)}</div><div className="total-cell number">{formatNpr(totals.cashExpense)}</div><div className="total-cell number">{formatNpr(totals.mobileExpense)}</div>
          <div className="total-cell number">{formatNpr(totals.sales)}</div><div className="total-cell number">{formatNpr(totals.sales-totals.mobile)}</div><div className="total-cell number">{formatNpr(totals.mobile)}</div>
          <div className="total-cell number">{formatNpr(balances.cash)}</div><div className="total-cell number">{formatNpr(balances.mobile)}</div><div className="total-cell total-end"/>
        </div>
      </div></div>
      <h2 style={{margin:'8px 0 0',fontSize:16,fontWeight:600}}>तस्बिरहरू (Uploaded images)</h2>
      {!files.length?<div className="muted">No images uploaded yet.</div>:<div className="file-grid">{files.map(f=><div className="file-card" key={f.id}>{f.mimeType.startsWith('image/')?<button className="thumb" onClick={()=>setView(f)}><img src={f.url} alt={f.originalName}/></button>:<a className="pdf-thumb" href={f.url} target="_blank" rel="noreferrer">PDF file</a>}<div className="file-info"><span className="file-name">{formatBsDate(adToBs(f.recordDate))} · {f.recordDate} · {f.originalName}</span><a href={f.url} download={f.originalName}>Download</a></div></div>)}</div>}
    </section>
    {view&&<div className="modal"><img src={view.url} alt={view.originalName}/><button className="btn" onClick={()=>setView(null)}>Close</button></div>}
  </div>;
}
export default function Page(){return <AuthGate><MonthPage/></AuthGate>}
