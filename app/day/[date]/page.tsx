'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AuthGate } from '@/components/auth-gate';
import { Header } from '@/components/header';
import { NepaliDatePicker } from '@/components/nepali-date-picker';
import { Tile } from '@/components/tile';
import { FileUploader } from '@/components/file-uploader';
import { formatNpr, paisaToInput } from '@/lib/money';
import { adToBs, bsMonthKey, formatBsDate, formatBsWithWeekday, formatEnglishDate, formatEnglishShortDate } from '@/lib/nepali-date';
import type { RegisterEntry, RegisterFile } from '@/lib/types';

type Draft = RegisterEntry & { amount:string; sale:string; mobile:string };
const empty=(date:string):Draft=>({id:'',recordDate:date,description:'',quantity:'',amountPaisa:0,salePaisa:0,mobilePaisa:0,remarks:'',createdAt:'',amount:'',sale:'',mobile:''});
const toDraft=(x:RegisterEntry):Draft=>({...x,amount:paisaToInput(x.amountPaisa),sale:paisaToInput(x.salePaisa),mobile:paisaToInput(x.mobilePaisa)});
const localDate=(date:string)=>new Date(`${date}T12:00:00`);
const dateLabel=(date:string)=>formatBsWithWeekday(adToBs(date));
const nextDate=(date:string,n:number)=>{const d=localDate(date);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA');};
const monthOf=(date:string)=>bsMonthKey(adToBs(date));

function DayPage(){
  const {date}=useParams<{date:string}>(); const router=useRouter(); const [rows,setRows]=useState<Draft[]>([]);const [files,setFiles]=useState<RegisterFile[]>([]);const [mobileToDate,setMobileToDate]=useState(0);const [status,setStatus]=useState('Loading…');const [view,setView]=useState<RegisterFile|null>(null);
  const load=useCallback(async()=>{setStatus('Loading…');const r=await fetch(`/api/dates/${date}`);if(!r.ok){setStatus('Could not load this date.');return;}const d=await r.json();setRows([...d.entries.map(toDraft),...Array.from({length:Math.max(0,10-d.entries.length)},()=>empty(date))]);setFiles(d.files);setMobileToDate(d.mobileToDate);setStatus('All changes saved');},[date]);useEffect(()=>{load();},[load]);
  const totals=useMemo(()=>rows.reduce((a,r)=>({expenses:a.expenses+(Number(r.amountPaisa)||0),sales:a.sales+(Number(r.salePaisa)||0),mobile:a.mobile+(Number(r.mobilePaisa)||0)}),{expenses:0,sales:0,mobile:0}),[rows]);
  function edit(index:number,field:keyof Draft,value:string){setRows(old=>old.map((r,i)=>i===index?{...r,[field]:value}:r));}
  async function save(index:number){const row=rows[index]; if(!row) return; const has=Boolean(row.description||row.quantity||row.amount||row.sale||row.mobile||row.remarks);if(!has)return;setStatus('Saving…');const r=await fetch('/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,recordDate:date,description:row.description,quantity:row.quantity,amount:row.amount,sale:row.sale,mobile:row.mobile,remarks:row.remarks})});const d=await r.json();if(!r.ok){setStatus(d.error||'Failed to save');return;}setRows(old=>old.map((x,i)=>i===index?toDraft(d.entry):x));setStatus('All changes saved');load();}
  async function clear(index:number){const row=rows[index]; if(row.id) {setStatus('Saving…');await fetch('/api/entries',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id})});}setRows(old=>old.map((x,i)=>i===index?empty(date):x));setStatus('All changes saved');load();}
  async function removeFile(id:string) {
    const response = await fetch('/api/attachments', { method:'DELETE', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id}) });
    if (!response.ok) throw new Error('Could not remove the file. Please try again.');
    setFiles(old => old.filter(file => file.id !== id));
  }
  const error = status.includes('Failed') || status.includes('Could not load');
  return <div className="app"><Header title={dateLabel(date)} subtitle={`${formatEnglishDate(date)} · Type straight into the rows. Amounts are in NPR.`} month={monthOf(date)} active="calendar"/><div className="totals"><Tile label="खर्च (Expenses) this day" value={totals.expenses}/><Tile label="बिक्री (Sale) this day" value={totals.sales}/><Tile label="Mobile Banking this day" value={totals.mobile}/><Tile label="Mobile Banking up to date" value={mobileToDate}/></div><div className="day-nav"><Link className="btn" href={`/?month=${monthOf(date)}`}>← Calendar</Link><Link className="btn" href={`/day/${nextDate(date,-1)}`}>‹ Previous day</Link><NepaliDatePicker value={date} onChange={next=>router.push(`/day/${next}`)}/><Link className="btn" href={`/day/${nextDate(date,1)}`}>Next day ›</Link>{error&&<span className="saving error" role="alert">{status}</span>}</div><section className="sheet"><div className="sheet-month-label">महिना: {formatBsDate(adToBs(date)).replace(/^\S+ /, '')} <span>({new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(localDate(date))})</span></div><Register rows={rows} edit={edit} save={save} clear={clear}/><div className="upload"><button className="btn btn-green" onClick={()=>setRows(old=>[...old,empty(date)])}>+ Add row</button></div><FileUploader key={date} date={date} onUploaded={uploaded => setFiles(old => [...old, ...uploaded])}/><Files files={files} onView={setView} onRemove={removeFile}/></section>{view&&<div className="modal"><img src={view.url} alt={view.originalName}/><button className="btn" onClick={()=>setView(null)}>Close</button></div>}</div>;
}
function Register({rows,edit,save,clear}:{rows:Draft[];edit:(i:number,f:keyof Draft,v:string)=>void;save:(i:number)=>void;clear:(i:number)=>void}){const t=rows.reduce((a,r)=>({e:a.e+(r.amountPaisa||0),s:a.s+(r.salePaisa||0),m:a.m+(r.mobilePaisa||0)}),{e:0,s:0,m:0});let running=0;return <div className="table-wrap"><div className="register"><div className="register-head"><div className="head-cell expense-head">खर्च (Expenses)</div><div className="head-cell">मिति<br/>(Date)</div><div className="head-cell">विवरण<br/>(Description)</div><div className="head-cell">परिमाण<br/>(Quantity)</div><div className="head-cell">मूल्य<br/>(Amount)</div><div className="head-cell two-high">बिक्री<br/>(Sale)</div><div className="head-cell two-high">मोबाइल<br/>(Mobile Banking)</div><div className="head-cell two-high">मोबाइल<br/>(Mobile Banking up to date)</div><div className="head-cell two-high">कैफियत<br/>(Remarks)</div><div className="head-cell two-high"/></div>{rows.map((r,i)=>{running+=r.mobilePaisa||0;return <div className="register-row" key={r.id||i}><div className="row-date date-pair"><span>{formatBsDate(adToBs(r.recordDate)).replace(/ \S+$/, '')}</span><small>{formatEnglishShortDate(r.recordDate)}</small></div><input className="cell-input" aria-label="Description" value={r.description} onChange={e=>edit(i,'description',e.target.value)} onBlur={()=>save(i)}/><input className="cell-input" aria-label="Quantity" value={r.quantity} onChange={e=>edit(i,'quantity',e.target.value)} onBlur={()=>save(i)}/><input className="cell-input number" inputMode="decimal" aria-label="Amount" value={r.amount} onChange={e=>edit(i,'amount',e.target.value)} onBlur={()=>save(i)}/><input className="cell-input number" inputMode="decimal" aria-label="Sale" value={r.sale} onChange={e=>edit(i,'sale',e.target.value)} onBlur={()=>save(i)}/><input className="cell-input number" inputMode="decimal" aria-label="Mobile banking" value={r.mobile} onChange={e=>edit(i,'mobile',e.target.value)} onBlur={()=>save(i)}/><div className="running">{r.mobilePaisa?formatNpr(running):''}</div><input className="cell-input" aria-label="Remarks" value={r.remarks} onChange={e=>edit(i,'remarks',e.target.value)} onBlur={()=>save(i)}/><button className="clear" aria-label="Clear row" onClick={()=>clear(i)}>×</button></div>})}<div className="register-total"><div className="total-cell total-label">जम्मा (Total)</div><div className="total-cell number">{formatNpr(t.e)}</div><div className="total-cell number">{formatNpr(t.s)}</div><div className="total-cell number">{formatNpr(t.m)}</div><div className="total-cell number">{formatNpr(t.m)}</div><div className="total-cell total-end"/></div></div></div>}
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
