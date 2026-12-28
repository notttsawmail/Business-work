// Bikram Sambat month lengths for BS 2000–2100. The table is derived from
// bikram-sambat-ts (MIT, https://github.com/SuprimKhatri77/bikram-sambat-ts).
// It is kept local so conversion works offline in browsers and on Vercel.
export type BsDate = { year: number; month: number; day: number };

const FIRST_YEAR = 2000;
const LAST_YEAR = 2100;
const EPOCH_AD = '1943-04-14'; // BS 2000-01-01
const DAY_MS = 86_400_000;

const calendar: readonly (readonly number[])[] = [
  [30,32,31,32,31,30,30,30,29,30,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[30,32,31,32,31,30,30,30,29,30,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],
  [31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],
  [31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,30],[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[30,32,31,32,31,30,30,30,29,30,29,31],
  [31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[30,32,31,32,31,31,29,30,30,29,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],
  [31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,30],[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,30],
  [31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,29,30,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,29,30,30,29,29,31],
  [31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,30],[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],
  [31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,32,31,30,30,30,29,29,30,30],[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,32,31,30,30,29,30,29,30,30],
  [31,32,31,32,31,30,30,30,29,29,30,30],[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,31,32,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],
  [31,31,32,31,31,30,30,30,29,30,30,30],[31,32,31,32,30,31,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[31,31,32,31,31,31,30,30,30,30,30,30],[30,31,32,32,30,31,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[31,31,32,31,31,31,30,30,29,30,30,30],[30,31,32,32,31,30,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[31,31,32,31,31,30,30,30,29,30,30,30],[31,31,32,31,31,31,30,29,30,30,30,30],[30,31,32,32,31,30,30,29,30,29,30,30],[31,32,31,31,31,30,30,30,29,30,30,30],[31,31,32,31,31,31,29,30,29,30,29,31],[31,31,32,31,31,31,30,29,29,30,30,30],[31,32,31,32,31,30,30,30,29,29,30,31],
];

export const nepaliMonths = ['बैशाख','जेठ','असार','साउन','भदौ','असोज','कार्तिक','मंसिर','पुष','माघ','फागुन','चैत'] as const;
export const englishBsMonths = ['Baishakh','Jestha','Ashadh','Shrawan','Bhadra','Ashwin','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'] as const;
const weekdays = ['आइतबार','सोमबार','मंगलबार','बुधबार','बिहिबार','शुक्रबार','शनिबार'] as const;
const nepaliDigits = ['०','१','२','३','४','५','६','७','८','९'] as const;

const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const isoFromMs = (value: number) => new Date(value).toISOString().slice(0, 10);
const inRange = (year: number) => year >= FIRST_YEAR && year <= LAST_YEAR;

export function toNepaliDigits(value: string | number) { return String(value).replace(/\d/g, digit => nepaliDigits[Number(digit)]); }
export function isValidBsDate({ year, month, day }: BsDate) { return inRange(year) && month >= 1 && month <= 12 && day >= 1 && day <= calendar[year - FIRST_YEAR][month - 1]; }
export function daysInBsMonth(year: number, month: number) { return inRange(year) && month >= 1 && month <= 12 ? calendar[year - FIRST_YEAR][month - 1] : 0; }

function offsetForBsDate({ year, month, day }: BsDate) {
  if (!isValidBsDate({ year, month, day })) throw new Error('Date is outside the supported Bikram Sambat range.');
  let offset = day - 1;
  for (let current = FIRST_YEAR; current < year; current += 1) offset += calendar[current - FIRST_YEAR].reduce((sum, length) => sum + length, 0);
  for (let current = 1; current < month; current += 1) offset += daysInBsMonth(year, current);
  return offset;
}

export function bsToAdIso(date: BsDate) { return isoFromMs(utc(EPOCH_AD) + offsetForBsDate(date) * DAY_MS); }

export function adToBs(iso: string): BsDate {
  let remaining = Math.round((utc(iso) - utc(EPOCH_AD)) / DAY_MS);
  if (remaining < 0) throw new Error('Date is outside the supported Bikram Sambat range.');
  for (let year = FIRST_YEAR; year <= LAST_YEAR; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const length = daysInBsMonth(year, month);
      if (remaining < length) return { year, month, day: remaining + 1 };
      remaining -= length;
    }
  }
  throw new Error('Date is outside the supported Bikram Sambat range.');
}

export function addBsMonths(date: Pick<BsDate, 'year' | 'month'>, amount: number): Pick<BsDate, 'year' | 'month'> {
  const index = (date.year - FIRST_YEAR) * 12 + date.month - 1 + amount;
  const year = FIRST_YEAR + Math.floor(index / 12);
  const month = ((index % 12) + 12) % 12 + 1;
  if (!inRange(year)) throw new Error('Date is outside the supported Bikram Sambat range.');
  return { year, month };
}

export function formatBsDate(date: BsDate) { return `${toNepaliDigits(date.day)} ${nepaliMonths[date.month - 1]} ${toNepaliDigits(date.year)}`; }
export function formatBsMonth(date: Pick<BsDate, 'year' | 'month'>) { return `${nepaliMonths[date.month - 1]} ${toNepaliDigits(date.year)}`; }
export function formatBsWithWeekday(date: BsDate) { return `${weekdays[new Date(`${bsToAdIso(date)}T00:00:00Z`).getUTCDay()]}, ${formatBsDate(date)}`; }
export function formatEnglishDate(iso: string) { return new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)); }
export function formatEnglishShortDate(iso: string) { return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)); }
export function formatDatePair(iso: string) { const bs = adToBs(iso); return { bs, nepali: formatBsDate(bs), english: formatEnglishDate(iso) }; }
export function bsWeekday(date: Pick<BsDate, 'year' | 'month'>) { return new Date(`${bsToAdIso({ ...date, day: 1 })}T00:00:00Z`).getUTCDay(); }
export function parseBsMonth(value: string | null): Pick<BsDate, 'year' | 'month'> | null { const match = value?.match(/^(\d{4})-(\d{2})$/); if (!match) return null; const date = { year: Number(match[1]), month: Number(match[2]) }; return inRange(date.year) && date.month >= 1 && date.month <= 12 ? date : null; }
export function bsMonthKey(date: Pick<BsDate, 'year' | 'month'>) { return `${date.year}-${String(date.month).padStart(2, '0')}`; }
