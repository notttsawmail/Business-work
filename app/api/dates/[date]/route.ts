import { NextResponse } from 'next/server';
import { ensureSchema, entriesForDate, entriesForRange, filesForDate } from '@/lib/db';
import { error, userOr401, validDate } from '@/lib/api';
import { adToBs, bsToAdIso } from '@/lib/nepali-date';
import { sumBalances } from '@/lib/balances';

export async function GET(_: Request, { params }: { params: Promise<{ date: string }> }) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const { date } = await params;
  if (!validDate(date)) return error('Invalid date.');
  await ensureSchema();
  const bsDate = adToBs(date);
  const start = bsToAdIso({ ...bsDate, day: 1 });
  const [entries, files, monthEntries] = await Promise.all([entriesForDate(date), filesForDate(date), entriesForRange(start, date)]);
  const openingBalances = sumBalances(monthEntries.filter(entry => entry.recordDate < date));
  return NextResponse.json({ entries, files: files.map((file) => ({ ...file, url: `/api/files/${file.id}` })), openingBalances, balances: sumBalances(entries, openingBalances) });
}
