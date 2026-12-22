import { HOLIDAYS } from "./params.ts";
import { addDays, addMonths, diffDays, isHoliday, isMonthEnd, monthEnd, weekday, type Ymd } from "./dates.ts";

export interface LeaveInput {
  today: Ymd;
  /** retire: 退職日が決まっている ／ lastWork: 最後に出社する日が決まっている */
  mode: "retire" | "lastWork";
  date: Ymd;
  /** 残っている有給（日） */
  leaveDays: number;
  /** 定休の曜日。0=日 … 6=土 */
  offWeekdays: number[];
  offHolidays: boolean;
  /** 12/29〜1/3 を会社の休みとして扱う */
  offYearEnd: boolean;
}

export interface LeaveResult {
  retireDate: Ymd;
  lastWorkDate: Ymd | null;
  leaveFrom: Ymd | null;
  leaveTo: Ymd | null;
  usedLeave: number;
  unusedLeave: number;
  /** 明日から最終出社日までの出勤日数 */
  workdaysLeft: number;
  /** 民法627条の目安（退職日の14日前） */
  noticeTwoWeeks: Ymd;
  noticeOneMonth: Ymd;
  noticeTwoWeeksPassed: boolean;
  noticeOneMonthPassed: boolean;
  isMonthEnd: boolean;
  /** 月末退職にする場合の候補日（すでに月末なら null） */
  monthEndCandidate: Ymd | null;
  lossDate: Ymd;
  pensionDeadline: Ymd;
  voluntaryInsuranceDeadline: Ymd;
  beyondHolidayData: boolean;
}

export const isWorkday = (d: Ymd, i: Pick<LeaveInput, "offWeekdays" | "offHolidays" | "offYearEnd">): boolean => {
  if (i.offWeekdays.includes(weekday(d))) return false;
  if (i.offHolidays && isHoliday(d)) return false;
  if (i.offYearEnd) {
    const md = d.slice(5);
    if (md >= "12-29" || md <= "01-03") return false;
  }
  return true;
};

/** 土日祝なら次の平日へ（任意継続の締切は翌営業日に延びる） */
const nextBusinessDay = (d: Ymd): Ymd => {
  let x = d;
  while ([0, 6].includes(weekday(x)) || isHoliday(x) || x.slice(5) >= "12-29" || x.slice(5) <= "01-03") x = addDays(x, 1);
  return x;
};

export class LeaveError extends Error {}

export function calcLeave(i: LeaveInput): LeaveResult {
  if (new Set(i.offWeekdays).size >= 7) throw new LeaveError("休みの曜日は6日以内で選んでください。");
  if (!(i.leaveDays >= 0 && i.leaveDays <= 60)) throw new LeaveError("有給の残りは0〜60日で入れてください。");
  if (diffDays(i.today, i.date) < 0) throw new LeaveError("今日より後の日付を入れてください。");
  if (diffDays(i.today, i.date) > 730) throw new LeaveError("2年以内の日付を入れてください。");

  // 半日の有給は、1日休む日として数える
  const need = Math.ceil(i.leaveDays);
  let retireDate: Ymd;
  let lastWorkDate: Ymd | null = null;
  let leaveFrom: Ymd | null = null;
  let leaveTo: Ymd | null = null;
  let used = 0;

  if (i.mode === "retire") {
    retireDate = i.date;
    let d = retireDate;
    // 退職日から前にさかのぼって、出勤日を有給に当てる
    while (used < need && diffDays(i.today, d) > 0) {
      if (isWorkday(d, i)) {
        used++;
        leaveFrom = d;
        leaveTo ??= d;
      }
      d = addDays(d, -1);
    }
    while (diffDays(i.today, d) >= 0) {
      if (isWorkday(d, i)) {
        lastWorkDate = d;
        break;
      }
      d = addDays(d, -1);
    }
  } else {
    lastWorkDate = i.date;
    let d = i.date;
    while (used < need) {
      d = addDays(d, 1);
      if (isWorkday(d, i)) {
        used++;
        leaveFrom ??= d;
        leaveTo = d;
      }
    }
    retireDate = d;
  }

  let workdaysLeft = 0;
  if (lastWorkDate) {
    for (let d = addDays(i.today, 1); diffDays(d, lastWorkDate) >= 0; d = addDays(d, 1)) if (isWorkday(d, i)) workdaysLeft++;
  }
  const lossDate = addDays(retireDate, 1);
  const noticeTwoWeeks = addDays(retireDate, -14);
  const noticeOneMonth = addMonths(retireDate, -1);
  return {
    retireDate,
    lastWorkDate,
    leaveFrom,
    leaveTo,
    usedLeave: used === need ? i.leaveDays : used,
    unusedLeave: used === need ? 0 : i.leaveDays - used,
    workdaysLeft,
    noticeTwoWeeks,
    noticeOneMonth,
    noticeTwoWeeksPassed: diffDays(i.today, noticeTwoWeeks) < 0,
    noticeOneMonthPassed: diffDays(i.today, noticeOneMonth) < 0,
    isMonthEnd: isMonthEnd(retireDate),
    monthEndCandidate: isMonthEnd(retireDate) ? null : monthEnd(retireDate),
    lossDate,
    // 退職日の翌日から14日以内
    pensionDeadline: addDays(lossDate, 13),
    // 資格喪失日から20日以内（休日なら翌営業日）
    voluntaryInsuranceDeadline: nextBusinessDay(addDays(lossDate, 19)),
    beyondHolidayData: retireDate > HOLIDAYS.validUntil,
  };
}

const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** カレンダーに取り込むファイルの中身（終日の予定） */
export function toIcs(events: { date: Ymd; title: string; note?: string }[], stamp: string): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//careerlounge.jp//taishoku-bi//JA", "CALSCALE:GREGORIAN"];
  events.forEach((e, n) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.date}-${n}@careerlounge.jp`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, "")}`,
      `SUMMARY:${icsText(e.title)}`,
      ...(e.note ? [`DESCRIPTION:${icsText(e.note)}`] : []),
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
