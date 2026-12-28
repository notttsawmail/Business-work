import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ensureSchema, findFile } from '@/lib/db';
import { error, userOr401 } from '@/lib/api';

export const runtime = 'nodejs';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  await ensureSchema(); const { id } = await params;
  const file = await findFile(id); if (!file) return error('File not found.', 404);
  try {
    const body = await readFile(path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || 'data/uploads', file.storedName));
    return new Response(body, { headers: { 'Content-Type': file.mimeType, 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`, 'Cache-Control': 'private, max-age=300' } });
  } catch { return error('Stored file is unavailable.', 404); }
}
