import { test } from "node:test";
import assert from "node:assert/strict";
import { benefitDaily, benefitDays, calcUnemployment } from "../src/lib/tools/unemployment.ts";
import { calcRetirement, incomeTaxFor, deductionFor } from "../src/lib/tools/retirement.ts";
import { calcLeave, toIcs, isWorkday } from "../src/lib/tools/leave.ts";
import { addMonths, formatJa, isYmd, isMonthEnd, weekday } from "../src/lib/tools/dates.ts";
import { HOLIDAYS } from "../src/lib/tools/params.ts";

test("基本手当日額：厚労省の表の境目と一致する", () => {
  for (const age of [25, 35, 50, 62]) {
    assert.equal(benefitDaily(2000, age), 2562);
    assert.equal(benefitDaily(3203, age), 2562);
    assert.equal(benefitDaily(5479, age), 4383);
    assert.equal(benefitDaily(5480, age), 4384);
  }
  for (const age of [25, 35, 50]) assert.equal(benefitDaily(13490, age), 6745);
  assert.equal(benefitDaily(12120, 62), 5454);
  assert.equal(benefitDaily(99999, 29), 7450);
  assert.equal(benefitDaily(99999, 30), 8270);
  assert.equal(benefitDaily(99999, 44), 8270);
  assert.equal(benefitDaily(99999, 45), 9110);
  assert.equal(benefitDaily(99999, 60), 7830);
});

test("基本手当日額：賃金が上がって手当が下がることはない", () => {
  for (const age of [25, 35, 50, 62]) {
    let prev = 0;
    for (let w = 1000; w < 20000; w++) {
      const y = benefitDaily(w, age);
      assert.ok(y >= prev, `age=${age} w=${w}: ${prev} -> ${y}`);
      prev = y;
    }
  }
});

test("所定給付日数：ハローワークの表と一致する", () => {
  assert.deepEqual((["m6", "y1", "y5", "y10", "y20"] as const).map(t => benefitDays(40, t, false)), [90, 90, 90, 120, 150]);
  assert.deepEqual((["m6", "y1", "y5", "y10"] as const).map(t => benefitDays(29, t, true)), [90, 90, 120, 180]);
  assert.deepEqual((["m6", "y1", "y5", "y10", "y20"] as const).map(t => benefitDays(30, t, true)), [90, 120, 180, 210, 240]);
  assert.deepEqual((["m6", "y1", "y5", "y10", "y20"] as const).map(t => benefitDays(35, t, true)), [90, 150, 180, 240, 270]);
  assert.deepEqual((["m6", "y1", "y5", "y10", "y20"] as const).map(t => benefitDays(45, t, true)), [90, 180, 240, 270, 330]);
  assert.deepEqual((["m6", "y1", "y5", "y10", "y20"] as const).map(t => benefitDays(60, t, true)), [90, 150, 180, 210, 240]);
  assert.throws(() => benefitDays(29, "y20", true));
});

test("失業給付：自己都合は給付制限1か月、くり返しは3か月、会社都合はなし", () => {
  const base = { age: 32, monthlyWage: 300000, tenure: "y5" as const, retireDate: "2027-03-31", repeated: false };
  const self = calcUnemployment({ ...base, reason: "self" });
  assert.equal(self.wageDaily, 10000);
  assert.equal(self.days, 90);
  assert.equal(self.total, self.benefitDaily * 90);
  assert.equal(self.restrictionMonths, 1);
  assert.equal(self.assumedApply, "2027-04-10");
  assert.equal(self.payableFrom, "2027-05-17");
  assert.equal(calcUnemployment({ ...base, reason: "self", repeated: true }).restrictionMonths, 3);
  const co = calcUnemployment({ ...base, reason: "company" });
  assert.equal(self.periodEnd, "2028-03-31");
  assert.equal(calcUnemployment({ ...base, reason: "self", retireDate: "2027-02-28" }).periodEnd, "2028-02-29");
  const long = calcUnemployment({ ...base, age: 50, tenure: "y20", reason: "company" });
  assert.equal(long.days, 330);
  assert.equal(long.periodEnd, "2028-04-30");
  assert.equal(co.restrictionMonths, 0);
  assert.equal(co.days, 180);
  assert.equal(co.payableFrom, "2027-04-17");
  assert.equal(calcUnemployment({ ...base, reason: "contract" }).days, 180);
  assert.equal(calcUnemployment({ ...base, reason: "contract", retireDate: "2027-04-01" }).days, 90);
  assert.throws(() => calcUnemployment({ ...base, reason: "self", tenure: "m6" }));
  assert.throws(() => calcUnemployment({ ...base, reason: "self", age: 65 }));
});

test("退職金：国税庁と広島市の計算例と一致する", () => {
  assert.equal(incomeTaxFor(7_000_000), 994_454); // 国税庁 速算表の例
  assert.equal(deductionFor(11), 4_400_000); // 10年2か月
  assert.equal(deductionFor(30), 15_000_000);
  assert.equal(deductionFor(1), 800_000);
  const h = calcRetirement({ amount: 14_000_000, years: 25, months: 0, officer: false }); // 広島市の例
  assert.equal(h.deduction, 11_500_000);
  assert.equal(h.taxable, 1_250_000);
  assert.equal(h.cityTax, 75_000);
  assert.equal(h.prefTax, 50_000);
  assert.equal(calcRetirement({ amount: 8_000_000, years: 10, months: 2, officer: false }).withoutForm, 1_633_600); // 国税庁の例
});

test("退職金：5年以下の特例と、控除内なら税金0円", () => {
  const s = calcRetirement({ amount: 6_000_000, years: 5, months: 0, officer: false });
  assert.equal(s.rule, "short");
  assert.equal(s.taxable, 2_500_000);
  const o = calcRetirement({ amount: 6_000_000, years: 5, months: 0, officer: true });
  assert.equal(o.taxable, 4_000_000);
  assert.equal(calcRetirement({ amount: 6_000_000, years: 5, months: 1, officer: true }).rule, "half");
  const zero = calcRetirement({ amount: 1_500_000, years: 8, months: 0, officer: false });
  assert.equal(zero.totalTax, 0);
  assert.equal(zero.net, 1_500_000);
});

const weekendOff = { offWeekdays: [0, 6], offHolidays: true, offYearEnd: true };

test("退職日から逆算：有給10日、2027年3月31日退職", () => {
  const r = calcLeave({ today: "2026-12-22", mode: "retire", date: "2027-03-31", leaveDays: 10, ...weekendOff });
  // 3/31から前に: 31,30,29,26,25,24,23,(22祝),19,18,17 → 10日目は3/17
  assert.equal(r.leaveFrom, "2027-03-17");
  assert.equal(r.leaveTo, "2027-03-31");
  assert.equal(r.lastWorkDate, "2027-03-16");
  assert.equal(r.unusedLeave, 0);
  assert.equal(r.isMonthEnd, true);
  assert.equal(r.noticeTwoWeeks, "2027-03-17");
  assert.equal(r.noticeOneMonth, "2027-02-28");
  assert.equal(r.pensionDeadline, "2027-04-14");
  assert.equal(r.voluntaryInsuranceDeadline, "2027-04-20");
});

test("最終出社日から計算：逆算の結果と往復で一致する", () => {
  const f = calcLeave({ today: "2026-12-22", mode: "lastWork", date: "2027-03-16", leaveDays: 10, ...weekendOff });
  assert.equal(f.retireDate, "2027-03-31");
  assert.equal(f.leaveFrom, "2027-03-17");
});

test("有給を使い切れないときは残りを出す", () => {
  const r = calcLeave({ today: "2026-12-22", mode: "retire", date: "2026-12-28", leaveDays: 20, ...weekendOff });
  // 12/23,24,25,28 の4日だけ
  assert.equal(r.usedLeave, 4);
  assert.equal(r.unusedLeave, 16);
  assert.equal(r.lastWorkDate, "2026-12-22");
  assert.equal(r.noticeTwoWeeksPassed, true);
});

test("有給0日・半日・入力エラー", () => {
  const z = calcLeave({ today: "2026-12-22", mode: "retire", date: "2027-01-31", leaveDays: 0, ...weekendOff });
  assert.equal(z.lastWorkDate, "2027-01-29");
  assert.equal(z.leaveFrom, null);
  const h = calcLeave({ today: "2026-12-22", mode: "lastWork", date: "2027-01-29", leaveDays: 1.5, ...weekendOff });
  assert.equal(h.retireDate, "2027-02-02");
  assert.equal(h.usedLeave, 1.5);
  assert.throws(() => calcLeave({ today: "2026-12-22", mode: "retire", date: "2026-12-01", leaveDays: 1, ...weekendOff }));
  assert.throws(() => calcLeave({ today: "2026-12-22", mode: "retire", date: "2027-01-31", leaveDays: 1, ...weekendOff, offWeekdays: [0, 1, 2, 3, 4, 5, 6] }));
});

test("日付の部品", () => {
  assert.equal(addMonths("2027-03-31", -1), "2027-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(isYmd("2027-02-30"), false);
  assert.equal(isMonthEnd("2027-02-28"), true);
  assert.equal(formatJa("2027-03-22"), "2027年3月22日（月・祝）");
  assert.equal(isWorkday("2026-12-29", weekendOff), false);
  // 祝日データは重複なし、振替休日は月曜
  assert.equal(new Set(HOLIDAYS.days).size, HOLIDAYS.days.length);
  assert.equal(weekday("2027-03-22"), 1);
});

test("カレンダー用ファイル", () => {
  const s = toIcs([{ date: "2027-03-31", title: "退職日, 予定", note: "a\nb" }], "20261222T000000Z");
  assert.match(s, /DTSTART;VALUE=DATE:20270331\r\nDTEND;VALUE=DATE:20270401/);
  assert.match(s, /SUMMARY:退職日\\, 予定/);
});
