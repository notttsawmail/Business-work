import { NextResponse } from 'next/server';
import { ensureSchema, entriesForMonth, entriesForRange, filesForMonth, filesForRange } from '@/lib/db';
import { error, userOr401, validDate, validMonth } from '@/lib/api';

export async function GET(request: Request) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const url = new URL(request.url); const month = url.searchParams.get('month'); const from = url.searchParams.get('from'); const to = url.searchParams.get('to');
  if ((!validMonth(month) && !(validDate(from) && validDate(to) && from <= to))) return error('Use a valid month or date range.');
  await ensureSchema();
  const [entries, files] = validDate(from) && validDate(to) ? await Promise.all([entriesForRange(from, to), filesForRange(from, to)]) : await Promise.all([entriesForMonth(month!), filesForMonth(month!)]);
  return NextResponse.json({ entries, files: files.map((file) => ({ ...file, url: `/api/files/${file.id}` })) });
}
