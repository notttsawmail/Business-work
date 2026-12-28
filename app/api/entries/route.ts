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
    const entry = await saveEntry({
      id: typeof body.id === 'string' && body.id ? body.id : randomUUID(), recordDate: body.recordDate,
      description: String(body.description || ''), quantity: String(body.quantity || ''), amountPaisa: parsePaisa(body.amount),
      salePaisa: parsePaisa(body.sale), mobilePaisa: parsePaisa(body.mobile), remarks: String(body.remarks || ''), createdBy: user.id,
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
