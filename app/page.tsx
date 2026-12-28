'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthGate } from '@/components/auth-gate';
import { Header } from '@/components/header';
import { Tile } from '@/components/tile';
import { formatNpr } from '@/lib/money';
import { adToBs, addBsMonths, bsMonthKey, bsToAdIso, bsWeekday, daysInBsMonth, formatBsMonth, formatEnglishShortDate, parseBsMonth, toNepaliDigits } from '@/lib/nepali-date';

type Day = { date:string; expenses:number; sales:number; mobile:number; cashExpense:number; mobileExpense:number; fileCount:number };
const todayIso = () => new Date().toLocaleDateString('en-CA');

function Calendar() {
  const search = useSearchParams(); const router = useRouter(); const requested = parseBsMonth(search.get('month'));
  const [month, setMonth] = useState(() => requested || adToBs(todayIso()));
  const start = bsToAdIso({ ...month, day: 1 }); const end = bsToAdIso({ ...month, day: daysInBsMonth(month.year, month.month) });
  const [days, setDays] = useState<Day[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => {
    const gregorianMonths = [...new Set([start.slice(0, 7), end.slice(0, 7)])];
    setLoading(true);
    Promise.all(gregorianMonths.map(key => fetch(`/api/calendar?month=${key}`).then(response => response.json())))
      .then(results => setDays(results.flatMap(result => result.days || []).filter((day: Day) => day.date >= start && day.date <= end)))
      .finally(() => setLoading(false));
  }, [start, end]);
  const lookup = useMemo(() => new Map(days.map(day => [day.date, day])), [days]);
  const totals = days.reduce((sum, day) => ({ expenses: sum.expenses + day.expenses, sales: sum.sales + day.sales, mobile: sum.mobile + day.mobile, cashExpense: sum.cashExpense + (day.cashExpense || 0), mobileExpense: sum.mobileExpense + (day.mobileExpense || 0) }), { expenses: 0, sales: 0, mobile: 0, cashExpense: 0, mobileExpense: 0 });
  const first = bsWeekday(month), length = daysInBsMonth(month.year, month.month), cells = Math.ceil((first + length) / 7) * 7;
  function shift(amount: number) { const next = addBsMonths(month, amount); setMonth(next); router.replace(`/?month=${bsMonthKey(next)}`); }
  return <div className="app"><Header title="दैनिक हिसाब (Daily accounts)" subtitle="नेपाली मिति प्राथमिक छ; English date पनि देखाइन्छ।" month={bsMonthKey(month)} active="calendar"/><Totals {...totals}/><div className="row-gap"><div className="month-nav"><button className="btn" aria-label="Previous Nepali month" onClick={()=>shift(-1)}>‹</button><div className="month-label">{formatBsMonth(month)}<small>{start} to {end}</small></div><button className="btn" aria-label="Next Nepali month" onClick={()=>shift(1)}>›</button>{loading&&<span className="saving">Loading…</span>}</div><div className="calendar-wrap"><div className="calendar">{['आइत','सोम','मंगल','बुध','बिहि','शुक्र','शनि'].map(name=><div className="weekday" key={name}>{name}</div>)}{Array.from({length:cells},(_,index)=>{const day=index-first+1,inside=day>0&&day<=length;if(!inside)return <div key={index} className="calendar-cell outside"/>;const date=bsToAdIso({...month,day}),entry=lookup.get(date);return <Link key={index} href={`/day/${date}`} className={`calendar-cell ${date===todayIso()?'today':''}`}><span className="num">{toNepaliDigits(day)}<small>{formatEnglishShortDate(date)}</small></span>{entry?.expenses?<span className="cal-exp">खर्च {formatNpr(entry.expenses)}</span>:null}{entry?.sales?<span className="cal-sale">बिक्री {formatNpr(entry.sales)}</span>:null}{entry?.mobile?<span className="cal-mobile">मोबाइल {formatNpr(entry.mobile)}</span>:null}{entry?.fileCount?<span className="files-count">▤ {entry.fileCount}</span>:null}</Link>})}</div></div></div></div>;
}
function Totals({expenses,sales,mobile,cashExpense,mobileExpense}:{expenses:number;sales:number;mobile:number;cashExpense:number;mobileExpense:number}) { return <div className="totals"><Tile label="खर्च (Expenses) this month" value={expenses}/><Tile label="बिक्री (Total sales) this month" value={sales}/><Tile label="नगद खर्च (Cash expense) this month" value={cashExpense}/><Tile label="मोबाइल खर्च (Mobile expense) this month" value={mobileExpense}/><Tile label="नगद बाँकी (Cash balance) this month" value={sales-mobile-cashExpense}/><Tile label="मोबाइल बाँकी (Mobile balance) this month" value={mobile-mobileExpense}/></div>; }
export default function Home(){return <AuthGate><Calendar/></AuthGate>}
