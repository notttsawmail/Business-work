import { NextResponse } from 'next/server';
import { calendarForMonth, ensureSchema } from '@/lib/db';
import { userOr401, error, validMonth } from '@/lib/api';

export async function GET(request: Request) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const month = new URL(request.url).searchParams.get('month');
  if (!validMonth(month)) return error('Use month in YYYY-MM format.');
  await ensureSchema();
  const days = await calendarForMonth(month);
  const totals = days.reduce((a, d) => ({ expenses: a.expenses + d.expenses, sales: a.sales + d.sales, mobile: a.mobile + d.mobile, cashExpense: a.cashExpense + d.cashExpense, mobileExpense: a.mobileExpense + d.mobileExpense }), { expenses: 0, sales: 0, mobile: 0, cashExpense: 0, mobileExpense: 0 });
  return NextResponse.json({ days, totals: { ...totals, cashBalance: totals.sales - totals.mobile - totals.cashExpense, mobileToDate: totals.mobile - totals.mobileExpense } });
}
