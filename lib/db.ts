import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export type LocalUser = { id: string; email: string; username?: string; passwordHash: string; createdAt: string };
export type RegisterEntry = { id: string; recordDate: string; description: string; quantity: string; amountPaisa: number; salePaisa: number; mobilePaisa: number; cashExpensePaisa: number; mobileExpensePaisa: number; remarks: string; createdBy: string; createdAt: string; updatedAt: string; archivedAt?: string; archivedBy?: string };
export type RegisterFile = { id: string; recordDate: string; originalName: string; storedName: string; mimeType: string; sizeBytes: number; uploadedBy: string; createdAt: string; archivedAt?: string; archivedBy?: string };
type Store = { users: LocalUser[]; entries: RegisterEntry[]; files: RegisterFile[] };

// Vercel Functions can only write to /tmp. This keeps the app usable as a
// no-database demo there; its contents are intentionally temporary.
const defaultDataDir = process.env.VERCEL ? '/tmp/daily-business-register' : 'data';
const dataDir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || defaultDataDir);
const storePath = path.join(dataDir, 'register.json');
export const uploadDir = path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || path.join(defaultDataDir, 'uploads'));
const emptyStore = (): Store => ({ users: [], entries: [], files: [] });
let pending = Promise.resolve();

async function loadStore(): Promise<Store> {
  try {
    const value = JSON.parse(await readFile(storePath, 'utf8')) as Partial<Store>;
    return { users: value.users || [], entries: (value.entries || []).map(entry => ({ ...entry, cashExpensePaisa: entry.cashExpensePaisa ?? 0, mobileExpensePaisa: entry.mobileExpensePaisa ?? 0 })), files: value.files || [] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyStore();
    throw error;
  }
}

async function saveStore(store: Store) {
  const temporaryPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, storePath);
}

async function access<T>(operation: (store: Store) => T | Promise<T>, persist = false): Promise<T> {
  const next = pending.catch(() => undefined).then(async () => {
    const store = await loadStore();
    const result = await operation(store);
    if (persist) await saveStore(store);
    return result;
  });
  pending = next.then(() => undefined, () => undefined);
  return next;
}

export async function ensureSchema() { await mkdir(dataDir, { recursive: true }); await access(() => undefined, true); }
export function findUser(identifier: string) { return access((store) => store.users.find((user) => user.email.toLowerCase() === identifier || user.username?.toLowerCase() === identifier)); }
export function userCount() { return access((store) => store.users.length); }
export function addUser(user: LocalUser) { return access((store) => { store.users.push(user); }, true); }

export function saveEntry(entry: Omit<RegisterEntry, 'createdAt' | 'updatedAt'>) {
  return access((store) => {
    const now = new Date().toISOString(); const existing = store.entries.find((item) => item.id === entry.id);
    if (existing) Object.assign(existing, entry, { createdAt: existing.createdAt, updatedAt: now });
    else store.entries.push({ ...entry, createdAt: now, updatedAt: now });
    return store.entries.find((item) => item.id === entry.id)!;
  }, true);
}
export function archiveEntry(id: string, userId: string) { return access((store) => { const entry = store.entries.find((item) => item.id === id && !item.archivedAt); if (entry) Object.assign(entry, { archivedAt: new Date().toISOString(), archivedBy: userId }); }, true); }
export function entriesForDate(date: string) { return access((store) => store.entries.filter((entry) => entry.recordDate === date && !entry.archivedAt).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))); }
export function filesForDate(date: string) { return access((store) => store.files.filter((file) => file.recordDate === date && !file.archivedAt).sort((a, b) => a.createdAt.localeCompare(b.createdAt))); }
export function mobileToDate(date: string) { const month = date.slice(0, 7); return access((store) => store.entries.filter((entry) => !entry.archivedAt && entry.recordDate.slice(0, 7) === month && entry.recordDate <= date).reduce((sum, entry) => sum + entry.mobilePaisa, 0)); }
export function entriesForMonth(month: string) { return access((store) => store.entries.filter((entry) => !entry.archivedAt && entry.recordDate.startsWith(month)).sort((a, b) => a.recordDate.localeCompare(b.recordDate) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))); }
export function filesForMonth(month: string) { return access((store) => store.files.filter((file) => !file.archivedAt && file.recordDate.startsWith(month)).sort((a, b) => a.recordDate.localeCompare(b.recordDate) || a.createdAt.localeCompare(b.createdAt))); }
export function entriesForRange(from: string, to: string) { return access((store) => store.entries.filter((entry) => !entry.archivedAt && entry.recordDate >= from && entry.recordDate <= to).sort((a, b) => a.recordDate.localeCompare(b.recordDate) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))); }
export function filesForRange(from: string, to: string) { return access((store) => store.files.filter((file) => !file.archivedAt && file.recordDate >= from && file.recordDate <= to).sort((a, b) => a.recordDate.localeCompare(b.recordDate) || a.createdAt.localeCompare(b.createdAt))); }

export function calendarForMonth(month: string) {
  return access((store) => {
    const days = new Map<string, { date: string; expenses: number; sales: number; mobile: number; cashExpense: number; mobileExpense: number; fileCount: number }>();
    for (const entry of store.entries) if (!entry.archivedAt && entry.recordDate.startsWith(month)) { const day = days.get(entry.recordDate) || { date: entry.recordDate, expenses: 0, sales: 0, mobile: 0, cashExpense: 0, mobileExpense: 0, fileCount: 0 }; day.expenses += entry.amountPaisa; day.sales += entry.salePaisa; day.mobile += entry.mobilePaisa; day.cashExpense += entry.cashExpensePaisa; day.mobileExpense += entry.mobileExpensePaisa; days.set(entry.recordDate, day); }
    for (const file of store.files) if (!file.archivedAt && file.recordDate.startsWith(month)) { const day = days.get(file.recordDate) || { date: file.recordDate, expenses: 0, sales: 0, mobile: 0, cashExpense: 0, mobileExpense: 0, fileCount: 0 }; day.fileCount += 1; days.set(file.recordDate, day); }
    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  });
}
export function addFile(file: RegisterFile) { return access((store) => { store.files.push(file); }, true); }
export function findFile(id: string) { return access((store) => store.files.find((file) => file.id === id && !file.archivedAt)); }
export function archiveFile(id: string, userId: string) { return access((store) => { const file = store.files.find((item) => item.id === id && !item.archivedAt); if (file) Object.assign(file, { archivedAt: new Date().toISOString(), archivedBy: userId }); }, true); }
