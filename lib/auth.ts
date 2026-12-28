import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { randomUUID } from 'node:crypto';
import { addUser, ensureSchema, findUser, userCount } from './db';

export type SessionUser = { id: string; email: string; username?: string };
const COOKIE = 'daily_register_session';
const secret = () => process.env.AUTH_SECRET || 'local-development-secret-change-me';
const localUser: SessionUser = { id: 'local-user', email: 'local', username: 'local' };

export async function getUser(): Promise<SessionUser | null> {
  // Temporary local-only access: restore the cookie check below when login is needed again.
  return localUser;
  /*
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try { return jwt.verify(token, secret()) as SessionUser; } catch { return null; }
  */
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) throw new Error('UNAUTHORIZED');
  return user;
}

export async function authenticate(identifierInput: string, password: string): Promise<SessionUser | null> {
  await ensureSchema();
  const identifier = identifierInput.trim().toLowerCase();
  let user = await findUser(identifier);
  const adminUsername = (process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || 'owner').trim().toLowerCase();
  if (!user && await userCount() === 0 && identifier === adminUsername && password === (process.env.ADMIN_PASSWORD || 'change-this-local-password')) {
    const id = randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);
    user = { id, email: identifier, username: identifier, passwordHash, createdAt: new Date().toISOString() };
    await addUser(user);
  }
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  return { id: user.id, email: user.email, username: user.username };
}

export function sessionToken(user: SessionUser) { return jwt.sign(user, secret(), { expiresIn: '14d' }); }
export const sessionCookie = COOKIE;
