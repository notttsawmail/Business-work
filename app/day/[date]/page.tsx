'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AuthGate } from '@/components/auth-gate';
import { Header } from '@/components/header';
import { NepaliDatePicker } from '@/components/nepali-date-picker';
import { Tile } from '@/components/tile';
import { RegisterHeader } from '@/components/register-header';
import { addEntryToBalances, type Balances } from '@/lib/balances';
import { FileUploader } from '@/components/file-uploader';
import { formatNpr, paisaToInput, parsePaisa } from '@/lib/money';
import { adToBs, bsMonthKey, formatBsDate, formatBsWithWeekday, formatEnglishDate, formatEnglishShortDate } from '@/lib/nepali-date';
import type { RegisterEntry, RegisterFile } from '@/lib/types';

type Draft = RegisterEntry & { amount:string; sale:string; mobile:string; cashExpense:string; mobileExpense:string };
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
const empty=(date:string):Draft=>({id:newId(),recordDate:date,description:'',quantity:'',amountPaisa:0,salePaisa:0,mobilePaisa:0,cashExpensePaisa:0,mobileExpensePaisa:0,remarks:'',createdAt:'',amount:'',sale:'',mobile:'',cashExpense:'',mobileExpense:''});
const toDraft=(x:RegisterEntry):Draft=>({...x,cashExpensePaisa:x.cashExpensePaisa||0,mobileExpensePaisa:x.mobileExpensePaisa||0,amount:paisaToInput(x.amountPaisa),sale:paisaToInput(x.salePaisa),mobile:paisaToInput(x.mobilePaisa),cashExpense:paisaToInput(x.cashExpensePaisa||0),mobileExpense:paisaToInput(x.mobileExpensePaisa||0)});
const value=(input:string)=>{try{return parsePaisa(input)}catch{return 0}};
const movement=(row:Draft)=>({salePaisa:value(row.sale),mobilePaisa:value(row.mobile),cashExpensePaisa:value(row.cashExpense),mobileExpensePaisa:value(row.mobileExpense)});
const localDate=(date:string)=>new Date(`${date}T12:00:00`);
const dateLabel=(date:string)=>formatBsWithWeekday(adToBs(date));
const nextDate=(date:string,n:number)=>{const d=localDate(date);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA');};
const monthOf=(date:string)=>bsMonthKey(adToBs(date));

function DayPage(){
  const {date}=useParams<{date:string}>(); const router=useRouter(); const [rows,setRows]=useState<Draft[]>([]);const [files,setFiles]=useState<RegisterFile[]>([]);const [opening,setOpening]=useState<Balances>({cash:0,mobile:0}); const queues=useRef(new Map<string,Promise<void>>());const [status,setStatus]=useState('Loading…');const [view,setView]=useState<RegisterFile|null>(null);
  const load=useCallback(async()=>{setStatus('Loading…');const r=await fetch(`/api/dates/${date}`);if(!r.ok){setStatus('Could not load this date.');return;}const d=await r.json();setRows([...d.entries.map(toDraft),...Array.from({length:Math.max(0,10-d.entries.length)},()=>empty(date))]);setFiles(d.files);setOpening(d.openingBalances);setStatus('All changes saved');},[date]);useEffect(()=>{load();},[load]);
  const totals=useMemo(()=>rows.reduce((a,r)=>({expenses:a.expenses+value(r.amount),sales:a.sales+value(r.sale),mobile:a.mobile+value(r.mobile),cashExpense:a.cashExpense+value(r.cashExpense),mobileExpense:a.mobileExpense+value(r.mobileExpense)}),{expenses:0,sales:0,mobile:0,cashExpense:0,mobileExpense:0}),[rows]);
  const balances=useMemo(()=>rows.reduce((balance,row)=>addEntryToBalances(balance,movement(row)),opening),[rows,opening]);
  function edit(index:number,field:keyof Draft,input:string){setRows(old=>old.map((row,i)=>{if(i!==index)return row;const updated={...row,[field]:input};if(field==='cashExpense'||field==='mobileExpense'){try{const previousAmount=parsePaisa(row.amount);const previousAllocated=parsePaisa(row.cashExpense)+parsePaisa(row.mobileExpense);const allocated=parsePaisa(updated.cashExpense)+parsePaisa(updated.mobileExpense);updated.amount=paisaToInput(previousAmount>previousAllocated?Math.max(previousAmount,allocated):allocated);}catch{/* Keep the total until the amount is valid. */}}return updated;}));}
  function enqueue(id:string,action:()=>Promise<void>){const previous=queues.current.get(id)||Promise.resolve();const next=previous.catch(()=>{}).then(action);queues.current.set(id,next);void next.finally(()=>{if(queues.current.get(id)===next)queues.current.delete(id)}).catch(()=>{});return next;}
  async function save(index:number){const row=rows[index];if(!row||(!row.createdAt&&!queues.current.has(row.id)&&!row.description&&!row.quantity&&!row.amount&&!row.sale&&!row.mobile&&!row.cashExpense&&!row.mobileExpense&&!row.remarks))return;setStatus('Saving…');try{await enqueue(row.id,async()=>{const response=await fetch('/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,recordDate:date,description:row.description,quantity:row.quantity,amount:row.amount,sale:row.sale,mobile:row.mobile,cashExpense:row.cashExpense,mobileExpense:row.mobileExpense,remarks:row.remarks})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not save');setRows(old=>old.map(item=>item.id===row.id?{...item,createdAt:data.entry.createdAt}:item));});setStatus('All changes saved');}catch(e){setStatus(e instanceof Error?'Failed to save: '+e.message:'Failed to save');}}
  async function clear(index:number){const row=rows[index];if(!row)return;setStatus('Saving…');try{await enqueue(row.id,async()=>{const response=await fetch('/api/entries',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id})});if(!response.ok)throw new Error('Failed to clear row');});setRows(old=>old.map(item=>item.id===row.id?empty(date):item));setStatus('All changes saved');}catch{setStatus('Failed to clear row');}}
  async function removeFile(id:string) {
    const response = await fetch('/api/attachments', { method:'DELETE', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id}) });
    if (!response.ok) throw new Error('Could not remove the file. Please try again.');
    setFiles(old => old.filter(file => file.id !== id));
  }
  const error = status.includes('Failed') || status.includes('Could not load');
  return <div className="app"><Header title={dateLabel(date)} subtitle={`${formatEnglishDate(date)} · Type straight into the rows. Amounts are in NPR.`} month={monthOf(date)} active="calendar"/><div className="totals"><Tile label="खर्च (Expenses) this day" value={totals.expenses}/><Tile label="बिक्री (Sale) this day" value={totals.sales}/><Tile label="नगद खर्च (Cash expense) this day" value={totals.cashExpense}/><Tile label="मोबाइल खर्च (Mobile expense) this day" value={totals.mobileExpense}/><Tile label="नगद बाँकी (Cash balance) this month" value={balances.cash}/><Tile label="मोबाइल बाँकी (Mobile balance) this month" value={balances.mobile}/></div><div className="day-nav"><Link className="btn" href={`/?month=${monthOf(date)}`}>← Calendar</Link><Link className="btn" href={`/day/${nextDate(date,-1)}`}>‹ Previous day</Link><NepaliDatePicker value={date} onChange={next=>router.push(`/day/${next}`)}/><Link className="btn" href={`/day/${nextDate(date,1)}`}>Next day ›</Link><span className={`saving ${error?'error':''}`} role={error?'alert':'status'}>{status}</span></div><section className="sheet"><div className="sheet-month-label">महिना: {formatBsDate(adToBs(date)).replace(/^\S+ /, '')} <span>({new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(localDate(date))})</span></div><div className="register-explanation">Total sale includes mobile receipts; cash received is the difference. Enter cash and/or mobile expenses to calculate the amount. Older expenses are preserved; only the amount allocated to a payment method is deducted. Balances restart each Nepali month.</div><Register rows={rows} opening={opening} edit={edit} save={save} clear={clear}/><div className="upload"><button className="btn btn-green" onClick={()=>setRows(old=>[...old,empty(date)])}>+ Add row</button></div><FileUploader key={date} date={date} onUploaded={uploaded => setFiles(old => [...old, ...uploaded])}/><Files files={files} onView={setView} onRemove={removeFile}/></section>{view&&<div className="modal"><img src={view.url} alt={view.originalName}/><button className="btn" onClick={()=>setView(null)}>Close</button></div>}</div>;
}
function Register({rows,opening,edit,save,clear}:{rows:Draft[];opening:Balances;edit:(i:number,f:keyof Draft,v:string)=>void;save:(i:number)=>void;clear:(i:number)=>void}){
  let running=opening;
  const totals=rows.reduce((a,r)=>({expense:a.expense+value(r.amount),cashExpense:a.cashExpense+value(r.cashExpense),mobileExpense:a.mobileExpense+value(r.mobileExpense),sale:a.sale+value(r.sale),mobile:a.mobile+value(r.mobile)}),{expense:0,cashExpense:0,mobileExpense:0,sale:0,mobile:0});
  const finalBalance=rows.reduce((balance,row)=>addEntryToBalances(balance,movement(row)),opening);
  return <div className="table-wrap"><div className="register register-payments"><RegisterHeader/>
    {rows.map((row,i)=>{
      const current=movement(row);running=addEntryToBalances(running,current);
      const hasMovement=Boolean(row.sale||row.mobile||row.cashExpense||row.mobileExpense);
      const input=(field:'amount'|'sale'|'mobile'|'cashExpense'|'mobileExpense',label:string,readOnly=false)=><input className="cell-input number" inputMode="decimal" aria-label={label} value={row[field]} readOnly={readOnly} onChange={e=>edit(i,field,e.target.value)} onBlur={()=>save(i)}/>;
      return <div className="register-row" key={row.id}>
        <div className="row-date date-pair"><span>{formatBsDate(adToBs(row.recordDate)).replace(/ \S+$/, '')}</span><small>{formatEnglishShortDate(row.recordDate)}</small></div>
        <input className="cell-input" aria-label="Description" value={row.description} onChange={e=>edit(i,'description',e.target.value)} onBlur={()=>save(i)}/>
        <input className="cell-input" aria-label="Quantity" value={row.quantity} onChange={e=>edit(i,'quantity',e.target.value)} onBlur={()=>save(i)}/>
        {input('amount','Expense amount',Boolean(row.cashExpense||row.mobileExpense))}{input('cashExpense','Cash expense')}{input('mobileExpense','Mobile banking expense')}{input('sale','Total sale')}
        <div className="running">{row.sale||row.mobile?formatNpr(current.salePaisa-current.mobilePaisa):''}</div>{input('mobile','Mobile banking received')}
        <div className="running">{hasMovement?formatNpr(running.cash):''}</div><div className="running">{hasMovement?formatNpr(running.mobile):''}</div>
        <input className="cell-input" aria-label="Remarks" value={row.remarks} onChange={e=>edit(i,'remarks',e.target.value)} onBlur={()=>save(i)}/><button className="clear" aria-label="Clear row" onClick={()=>clear(i)}>×</button>
      </div>;
    })}
    <div className="register-total"><div className="total-cell total-label">जम्मा (Total)</div><div className="total-cell number">{formatNpr(totals.expense)}</div><div className="total-cell number">{formatNpr(totals.cashExpense)}</div><div className="total-cell number">{formatNpr(totals.mobileExpense)}</div><div className="total-cell number">{formatNpr(totals.sale)}</div><div className="total-cell number">{formatNpr(totals.sale-totals.mobile)}</div><div className="total-cell number">{formatNpr(totals.mobile)}</div><div className="total-cell number">{formatNpr(finalBalance.cash)}</div><div className="total-cell number">{formatNpr(finalBalance.mobile)}</div><div className="total-cell total-end"/></div>
  </div></div>;
}
function Files({files,onView,onRemove}:{files:RegisterFile[];onView:(f:RegisterFile)=>void;onRemove:(id:string)=>Promise<void>}) {
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  async function remove(file: RegisterFile) {
    if (!window.confirm(`Remove "${file.originalName}" from this date? The file will be archived.`)) return;
    setError('');
    setRemoving(file.id);
    try {
      await onRemove(file.id);
    } catch {
      setError('Could not remove the file. Please try again.');
    } finally {
      setRemoving(null);
    }
  }
  return <>
    <h2 style={{margin:'8px 0 0',fontSize:16,fontWeight:600}}>तस्बिरहरू (Uploaded images)</h2>
    {error && <div className="error" role="alert">{error}</div>}
    {!files.length && <div className="muted">No images uploaded yet.</div>}
    <div className="file-grid">{files.map(file => <div className="file-card" key={file.id}>
      {file.mimeType.startsWith('image/')
        ? <button className="thumb" onClick={()=>onView(file)} aria-label={`View ${file.originalName} larger`}><img src={file.url} alt={file.originalName}/></button>
        : <a className="pdf-thumb" href={file.url} target="_blank" rel="noreferrer">PDF file</a>}
      <div className="file-details">
        <span className="file-name">{file.originalName}</span>
        <div className="file-actions">
          <a className="file-action" href={file.url} download={file.originalName}>Download</a>
          <button className="file-action file-delete" type="button" disabled={removing !== null} onClick={()=>remove(file)} aria-label={`Delete ${file.originalName}`}>
            {removing === file.id ? 'Removing…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>)}</div>
  </>;
}
export default function Page(){return <AuthGate><DayPage/></AuthGate>}
