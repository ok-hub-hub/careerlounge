import { HOLIDAYS } from "./params.ts";

/** 日付は "YYYY-MM-DD" の文字列で受け渡しし、計算はUTCで行う（時差で1日ずれないように） */
export type Ymd = string;

const DAY = 86_400_000;
const holidaySet = new Set<string>(HOLIDAYS.days);
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export const isYmd = (s: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && toYmd(parse(s)) === s;

export const parse = (s: Ymd): number => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
export const toYmd = (t: number): Ymd => {
  const d = new Date(t);
  return Number.isNaN(t) ? "" : d.toISOString().slice(0, 10);
};
export const addDays = (s: Ymd, n: number): Ymd => toYmd(parse(s) + n * DAY);
export const diffDays = (a: Ymd, b: Ymd): number => Math.round((parse(b) - parse(a)) / DAY);
export const weekday = (s: Ymd): number => new Date(parse(s)).getUTCDay();
export const isHoliday = (s: Ymd): boolean => holidaySet.has(s);

export const addMonths = (s: Ymd, n: number): Ymd => {
  const y = +s.slice(0, 4);
  const m = +s.slice(5, 7) - 1 + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return toYmd(Date.UTC(y, m, Math.min(+s.slice(8, 10), last)));
};
export const isMonthEnd = (s: Ymd): boolean => addDays(s, 1).endsWith("-01");
export const monthEnd = (s: Ymd): Ymd =>
  toYmd(Date.UTC(+s.slice(0, 4), +s.slice(5, 7), 0));

export const formatJa = (s: Ymd): string =>
  `${+s.slice(0, 4)}年${+s.slice(5, 7)}月${+s.slice(8, 10)}日（${WEEK[weekday(s)]}${isHoliday(s) ? "・祝" : ""}）`;

/** 今日（見ている人の端末の日付） */
export const today = (): Ymd => {
  const d = new Date();
  return toYmd(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
};
