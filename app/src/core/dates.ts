/** Local-calendar date helpers. Dates are 'YYYY-MM-DD' strings. */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function today(now: Date = new Date()): string { return toISODate(now); }
export function parseISODate(s: string): Date { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function addDays(s: string, n: number): string { const d = parseISODate(s); d.setDate(d.getDate() + n); return toISODate(d); }
export function diffDays(a: string, b: string): number {
  // a - b in whole days, DST-safe via UTC
  const [ay, am, ad] = a.split('-').map(Number); const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd)) / 86400000);
}
export function maxDate(a: string, b?: string): string { return !b ? a : a >= b ? a : b; }
export function prettyDate(s: string, ref: string = today()): string {
  const d = diffDays(s, ref);
  if (d === 0) return 'today'; if (d === 1) return 'tomorrow'; if (d === -1) return 'yesterday';
  if (d > 1 && d < 7) return `in ${d} days`; if (d < -1 && d > -7) return `${-d} days ago`;
  return parseISODate(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
