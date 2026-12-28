import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { addFile, archiveFile, ensureSchema } from '@/lib/db';
import { error, userOr401, validDate } from '@/lib/api';

export const runtime = 'nodejs';
const allowed = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const safeName = (name: string) => path.basename(name).replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 150) || 'upload';

export async function POST(request: Request) {
  const user = await userOr401(); if (!user) return error('Sign in required.', 401);
  const form = await request.formData(); const date = form.get('date');
  if (typeof date !== 'string' || !validDate(date)) return error('Invalid date.');
  const uploads = form.getAll('files').filter((v): v is File => v instanceof File);
  if (!uploads.length) return error('Select at least one file.');
  const limit = Number(process.env.MAX_UPLOAD_BYTES || 10 * 1024 * 1024);
  for (const file of uploads) if (!allowed.has(file.type) || file.size > limit || !file.size) return error('Files must be JPG, PNG, or PDF and at most 10 MB each.');
  await ensureSchema();
  const root = path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || 'data/uploads'); await mkdir(root, { recursive: true });
  const results = [];
  for (const file of uploads) {
    const id = randomUUID(); const storedName = `${id}${path.extname(safeName(file.name)).toLowerCase()}`;
    await writeFile(path.join(/* turbopackIgnore: true */ root, storedName), Buffer.from(await file.arrayBuffer()));
    await addFile({ id, recordDate: date, originalName: safeName(file.name), storedName, mimeType: file.type, sizeBytes: file.size, uploadedBy: user.id, createdAt: new Date().toISOString() });
    results.push({ id, recordDate: date, originalName: safeName(file.name), mimeType: file.type, sizeBytes: file.size, url: `/api/files/${id}` });
  }
  return NextResponse.json({ files: results });
}

export async function DELETE(request: Request) {
  const user = await userOr401(); if (!user) return error('Sign in required.', 401);
  const { id } = await request.json().catch(() => ({})); if (!id) return error('File id is required.');
  await ensureSchema(); await archiveFile(id, user.id);
  return NextResponse.json({ ok: true });
}
