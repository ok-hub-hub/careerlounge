import { addDays, formatJa, isYmd, monthEnd, addMonths, today } from "../../lib/tools/dates";
import { calcLeave, LeaveError, toIcs, type LeaveResult } from "../../lib/tools/leave";
import { $, copyText, mount, num, radio, renderRows, renderWarnings, type Row } from "./ui";

let last: { result: LeaveResult; rows: Row[] } | null = null;

const dateInput = $<HTMLInputElement>("tb-date");
if (!dateInput.value) dateInput.value = monthEnd(addMonths(today(), 2));

const span = (r: LeaveResult) =>
  !r.leaveFrom || !r.leaveTo
    ? "なし"
    : r.leaveFrom === r.leaveTo
      ? formatJa(r.leaveFrom)
      : `${formatJa(r.leaveFrom)} 〜 ${formatJa(r.leaveTo)}`;

mount("tb", () => {
  const mode = radio("tb-mode") === "lastWork" ? "lastWork" : "retire";
  $("tb-date-label").textContent = mode === "retire" ? "退職日（会社に籍がある最後の日）" : "最後に出社する日";
  if (!isYmd(dateInput.value)) throw new LeaveError("日付を入れてください。");
  const leave = num($<HTMLInputElement>("tb-leave").value);
  if (Number.isNaN(leave) || leave * 2 !== Math.floor(leave * 2)) throw new LeaveError("有給の残りは、0.5日きざみの数字で入れてください。");

  const r = calcLeave({
    today: today(),
    mode,
    date: dateInput.value,
    leaveDays: leave,
    offWeekdays: [...document.querySelectorAll<HTMLInputElement>('input[name="tb-off"]:checked')].map(i => +i.value),
    offHolidays: $<HTMLInputElement>("tb-holiday").checked,
    offYearEnd: $<HTMLInputElement>("tb-yearend").checked,
  });

  $("tb-main-label").textContent = mode === "retire" ? "最後に出社する日" : "退職日";
  $("tb-main").textContent =
    mode === "retire" ? (r.lastWorkDate ? formatJa(r.lastWorkDate) : "出社する日はありません") : formatJa(r.retireDate);

  const rows: Row[] = [
    { label: "有給で休む期間", value: span(r), note: `有給 ${r.usedLeave}日分（会社の休みの日は数えません）` },
    mode === "retire"
      ? { label: "退職日", value: formatJa(r.retireDate) }
      : { label: "最後に出社する日", value: formatJa(r.lastWorkDate!) },
    { label: "引き継ぎに使える日", value: `あと${r.workdaysLeft}日`, note: "明日から最後の出社日までの、出勤日の数" },
    {
      label: "退職を伝える目安",
      value: `${formatJa(r.noticeOneMonth)} まで`,
      note: `「1か月前まで」と決めている会社の場合。就業規則の期間を先に確かめてください。期間の定めがない雇用なら、法律上は2週間前（${formatJa(r.noticeTwoWeeks)}）の申し出で終了できます。`,
    },
    {
      label: "社会保険料",
      value: r.isMonthEnd ? "退職する月の分もかかる" : "退職する前の月の分まで",
      note: r.isMonthEnd
        ? "月末の退職なので、会社の健康保険と厚生年金は退職月の分まで続きます。"
        : `月の途中の退職なので、退職月の分は国民年金と国民健康保険などを自分で払います。月末にするなら ${formatJa(r.monthEndCandidate!)}。`,
    },
    { label: "国民年金・国民健康保険", value: `${formatJa(r.pensionDeadline)} まで`, note: "すぐ次の会社に入らない場合に、市区町村の窓口で行う手続きの目安（14日以内）" },
    { label: "健康保険の任意継続", value: `${formatJa(r.voluntaryInsuranceDeadline)} まで`, note: "いまの健康保険を続けたい場合の申し込み期限（協会けんぽ。加入2か月以上が条件）。ほかの健康保険組合は、組合に確かめてください。" },
  ];
  renderRows($("tb-rows"), rows);

  const warn: string[] = [];
  if (r.unusedLeave > 0)
    warn.push(`有給が${r.unusedLeave}日残ります。すべて使うには、退職日を後ろにずらすか、会社に相談してください。買い取りは会社の義務ではありません。`);
  if (r.noticeTwoWeeksPassed) warn.push("退職日まで2週間を切っています。この日に退職するには、会社の合意が必要になることがあります。");
  else if (r.noticeOneMonthPassed) warn.push("「1か月前まで」と決めている会社では、申し出の期限を過ぎています。就業規則を確かめて、早めに相談してください。");
  if (r.beyondHolidayData) warn.push("2028年以降の祝日はまだ公表されていないため、祝日を数えずに計算しています。");
  renderWarnings($("tb-warn"), warn);
  last = { result: r, rows };
});

$("tb-copy").addEventListener("click", e => {
  if (!last) return;
  const { result: r } = last;
  const lines = [
    `最後に出社する日：${r.lastWorkDate ? formatJa(r.lastWorkDate) : "なし"}`,
    `有給で休む期間：${span(r)}（${r.usedLeave}日分）`,
    `退職日：${formatJa(r.retireDate)}`,
  ];
  void copyText(e.currentTarget as HTMLElement, lines.join("\n"));
});

$("tb-ics").addEventListener("click", () => {
  if (!last) return;
  const { result: r } = last;
  const ev = [
    { date: r.noticeOneMonth, title: "退職を伝える目安（1か月前）", note: "就業規則の期間を確かめる" },
    ...(r.lastWorkDate ? [{ date: r.lastWorkDate, title: "最後に出社する日" }] : []),
    ...(r.leaveFrom ? [{ date: r.leaveFrom, title: "有給の開始" }] : []),
    { date: r.retireDate, title: "退職日" },
    { date: r.pensionDeadline, title: "国民年金・国民健康保険の手続きの目安" },
    { date: r.voluntaryInsuranceDeadline, title: "健康保険の任意継続の期限" },
  ].filter(x => x.date >= addDays(today(), 0));
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const url = URL.createObjectURL(new Blob([toIcs(ev, stamp)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "taishoku-nittei.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
