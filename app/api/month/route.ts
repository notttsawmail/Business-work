import { NextResponse } from 'next/server';
import { ensureSchema, entriesForMonth, filesForMonth } from '@/lib/db';
import { error, userOr401, validMonth } from '@/lib/api';

export async function GET(request: Request) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const month = new URL(request.url).searchParams.get('month'); if (!validMonth(month)) return error('Use month in YYYY-MM format.');
  await ensureSchema();
  const [entries, files] = await Promise.all([entriesForMonth(month), filesForMonth(month)]);
  return NextResponse.json({ entries, files: files.map((file) => ({ ...file, url: `/api/files/${file.id}` })) });
}
