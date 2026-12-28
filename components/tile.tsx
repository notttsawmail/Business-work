'use client';
import { formatNpr } from '@/lib/money';

export function Tile({ label, value }: { label: string; value: number }) {
  return <div className="tile"><div className="tile-label">{label}</div><div className="tile-value">{formatNpr(value, true)}</div></div>;
}
