import { NextResponse } from 'next/server';
import { authenticate, sessionCookie, sessionToken } from '@/lib/auth';
import { error } from '@/lib/api';

export async function POST(request: Request) {
  const { identifier, email, password } = await request.json().catch(() => ({}));
  const loginIdentifier = identifier ?? email;
  if (typeof loginIdentifier !== 'string' || typeof password !== 'string') return error('Email or username and password are required.');
  const user = await authenticate(loginIdentifier, password);
  if (!user) return error('Incorrect email/username or password.', 401);
  const response = NextResponse.json({ user });
  response.cookies.set(sessionCookie, sessionToken(user), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 14 });
  return response;
}
