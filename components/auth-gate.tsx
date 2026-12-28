'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter(); const [ready, setReady] = useState(false);
  useEffect(() => { fetch('/api/auth/me').then((r) => r.json()).then((d) => { if (!d.user) router.replace('/login'); else setReady(true); }).catch(() => router.replace('/login')); }, [router]);
  return ready ? <>{children}</> : <main className="login"><span className="muted">Loading daily register…</span></main>;
}
