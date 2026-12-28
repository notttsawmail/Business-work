'use client';

import { adToBs, bsToAdIso, daysInBsMonth, englishBsMonths, formatEnglishDate, nepaliMonths, toNepaliDigits } from '@/lib/nepali-date';

export function NepaliDatePicker({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const date = adToBs(value);
  function update(part: 'year' | 'month' | 'day', raw: string) {
    const next = { ...date, [part]: Number(raw) };
    if (part !== 'day') next.day = Math.min(next.day, daysInBsMonth(next.year, next.month));
    onChange(bsToAdIso(next));
  }
  return <div className="bs-picker" aria-label="Nepali date picker">
    <select aria-label="Bikram Sambat year" value={date.year} onChange={event => update('year', event.target.value)}>{Array.from({ length: 101 }, (_, index) => 2000 + index).map(year => <option key={year} value={year}>{toNepaliDigits(year)}</option>)}</select>
    <select aria-label="Bikram Sambat month" value={date.month} onChange={event => update('month', event.target.value)}>{nepaliMonths.map((month, index) => <option key={month} value={index + 1}>{month} ({englishBsMonths[index]})</option>)}</select>
    <select aria-label="Bikram Sambat day" value={date.day} onChange={event => update('day', event.target.value)}>{Array.from({ length: daysInBsMonth(date.year, date.month) }, (_, index) => index + 1).map(day => <option key={day} value={day}>{toNepaliDigits(day)}</option>)}</select>
    <span className="bs-picker-ad">{formatEnglishDate(value)}</span>
  </div>;
}
