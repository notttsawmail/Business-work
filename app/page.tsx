'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthGate } from '@/components/auth-gate';
import { Header } from '@/components/header';
import { formatNpr } from '@/lib/money';
import { Tile } from '@/components/tile';

type Day = { date:string; expenses:number; sales:number; mobile:number; fileCount:number };
const monthKey = (d:Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const dayKey = (y:number,m:number,d:number) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const label = (d:Date) => new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(d);

function Calendar() {
  const search = useSearchParams(); const router = useRouter(); const initial = search.get('month'); const [month, setMonth] = useState(() => initial && /^\d{4}-\d\d$/.test(initial) ? new Date(`${initial}-01T12:00:00`) : new Date());
  const [days,setDays]=useState<Day[]>([]); const [loading,setLoading]=useState(true);
  const key=monthKey(month); useEffect(()=>{ setLoading(true); fetch(`/api/calendar?month=${key}`).then(r=>r.json()).then(d=>setDays(d.days||[])).finally(()=>setLoading(false)); },[key]);
  const lookup=useMemo(()=>new Map(days.map(d=>[d.date,d])),[days]); const totals=days.reduce((a,d)=>({expenses:a.expenses+d.expenses,sales:a.sales+d.sales,mobile:a.mobile+d.mobile}),{expenses:0,sales:0,mobile:0});
  const first=new Date(month.getFullYear(),month.getMonth(),1).getDay(), length=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(), cells=Math.ceil((first+length)/7)*7; const today=dayKey(new Date().getFullYear(),new Date().getMonth(),new Date().getDate());
  function shift(n:number){ const next=new Date(month.getFullYear(),month.getMonth()+n,1); setMonth(next); router.replace(`/?month=${monthKey(next)}`); }
  return <div className="app"><Header title="दैनिक हिसाब (Daily accounts)" subtitle="Click a date to enter or see its details." month={key} active="calendar" /><Totals expenses={totals.expenses} sales={totals.sales} mobile={totals.mobile} toDate={totals.mobile}/><div className="row-gap"><div className="month-nav"><button className="btn" aria-label="Previous month" onClick={()=>shift(-1)}>‹</button><div className="month-label">{label(month)}</div><button className="btn" aria-label="Next month" onClick={()=>shift(1)}>›</button>{loading&&<span className="saving">Loading…</span>}</div><div className="calendar-wrap"><div className="calendar">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=><div className="weekday" key={w}>{w}</div>)}{Array.from({length:cells},(_,i)=>{const n=i-first+1,inside=n>0&&n<=length,date=inside?dayKey(month.getFullYear(),month.getMonth(),n):'',d=lookup.get(date);return inside?<Link key={i} href={`/day/${date}`} className={`calendar-cell ${date===today?'today':''}`}><span className="num">{n}</span>{d?.expenses?<span className="cal-exp">खर्च {formatNpr(d.expenses)}</span>:null}{d?.sales?<span className="cal-sale">बिक्री {formatNpr(d.sales)}</span>:null}{d?.mobile?<span className="cal-mobile">मोबाइल {formatNpr(d.mobile)}</span>:null}{d?.fileCount?<span className="files-count">▤ {d.fileCount}</span>:null}</Link>:<div key={i} className="calendar-cell outside"/>})}</div></div></div></div>;
}
function Totals({expenses,sales,mobile,toDate}:{expenses:number;sales:number;mobile:number;toDate:number}) { return <div className="totals"><Tile label="खर्च (Expenses) this month" value={expenses}/><Tile label="बिक्री (Sale) this month" value={sales}/><Tile label="Mobile Banking this month" value={mobile}/><Tile label="Mobile Banking up to date" value={toDate}/></div>; }
export default function Home(){return <AuthGate><Calendar/></AuthGate>}
