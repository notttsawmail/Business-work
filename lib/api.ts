import { NextResponse } from 'next/server';
import { requireUser } from './auth';

export function validDate(value: string | null): value is string { return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00+05:45`).getTime()); }
export function validMonth(value: string | null): value is string { return !!value && /^\d{4}-\d{2}$/.test(value) && Number(value.slice(5)) >= 1 && Number(value.slice(5)) <= 12; }
export async function userOr401() {
  try { return await requireUser(); } catch { return null; }
}
export function error(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
