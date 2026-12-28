import { NextResponse } from 'next/server';
import { ensureSchema, entriesForDate, filesForDate, mobileToDate } from '@/lib/db';
import { error, userOr401, validDate } from '@/lib/api';

export async function GET(_: Request, { params }: { params: Promise<{ date: string }> }) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const { date } = await params;
  if (!validDate(date)) return error('Invalid date.');
  await ensureSchema();
  const [entries, files, running] = await Promise.all([entriesForDate(date), filesForDate(date), mobileToDate(date)]);
  return NextResponse.json({ entries, files: files.map((file) => ({ ...file, url: `/api/files/${file.id}` })), mobileToDate: running });
}
