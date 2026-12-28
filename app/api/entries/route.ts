import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { archiveEntry, ensureSchema, saveEntry } from '@/lib/db';
import { error, userOr401, validDate } from '@/lib/api';
import { parsePaisa } from '@/lib/money';

export async function POST(request: Request) {
  const user = await userOr401(); if (!user) return error('Sign in required.', 401);
  const body = await request.json().catch(() => null);
  if (!body || !validDate(body.recordDate)) return error('Invalid date.');
  try {
    await ensureSchema();
    const amountPaisa = parsePaisa(body.amount);
    const cashExpensePaisa = parsePaisa(body.cashExpense);
    const mobileExpensePaisa = parsePaisa(body.mobileExpense);
    const allocatedExpense = cashExpensePaisa + mobileExpensePaisa;
    if (!Number.isSafeInteger(allocatedExpense)) return error('Expense amount is too large.');
    if (allocatedExpense > amountPaisa) return error('Cash and mobile expenses cannot exceed the total expense amount.');
    const entry = await saveEntry({
      id: typeof body.id === 'string' && body.id ? body.id : randomUUID(), recordDate: body.recordDate,
      description: String(body.description || ''), quantity: String(body.quantity || ''), amountPaisa,
      salePaisa: parsePaisa(body.sale), mobilePaisa: parsePaisa(body.mobile), cashExpensePaisa, mobileExpensePaisa, remarks: String(body.remarks || ''), createdBy: user.id,
    });
    return NextResponse.json({ entry });
  } catch (e) { return error(e instanceof Error ? e.message : 'Could not save entry.'); }
}

export async function DELETE(request: Request) {
  const user = await userOr401(); if (!user) return error('Sign in required.', 401);
  const { id } = await request.json().catch(() => ({})); if (!id) return error('Entry id is required.');
  await ensureSchema(); await archiveEntry(id, user.id);
  return NextResponse.json({ ok: true });
}
