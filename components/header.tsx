'use client';
import Link from 'next/link';

export function Header({ title, subtitle, month, active }: { title: string; subtitle: string; month: string; active: 'calendar'|'month' }) {
  return <><div className="top"><div><h1 className="title">{title}</h1><div className="sub">{subtitle}</div></div><div className="navs"><Link className={`btn btn-green ${active === 'calendar' ? 'btn-active' : ''}`} href={`/?month=${month}`}>पात्रो (Calendar)</Link><Link className={`btn btn-green ${active === 'month' ? 'btn-active' : ''}`} href={`/month/${month}`}>महिना पाना (Month sheet)</Link></div></div></>;
}
