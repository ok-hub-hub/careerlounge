import { UNEMPLOYMENT as P } from "./params.ts";
import { addDays, addMonths, type Ymd } from "./dates.ts";

/** self: 自己都合 ／ company: 倒産・解雇など ／ contract: 更新を希望したが契約満了 */
export type Reason = "self" | "company" | "contract";
/** 雇用保険に入っていた期間 */
export type Tenure = "m6" | "y1" | "y5" | "y10" | "y20";

export interface UnemploymentInput {
  age: number;
  /** 離職前6か月の、賞与を除く月の額面（平均） */
  monthlyWage: number;
  tenure: Tenure;
  reason: Reason;
  retireDate: Ymd;
  /** 過去5年に自己都合で2回以上やめて受給資格の決定を受けた */
  repeated: boolean;
}

export interface UnemploymentResult {
  wageDaily: number;
  benefitDaily: number;
  capped: boolean;
  days: number;
  total: number;
  per28days: number;
  /** 給付制限の月数。会社都合などは0 */
  restrictionMonths: number;
  /** 退職の10日後に手続きした場合の、支給対象になる最初の日 */
  assumedApply: Ymd;
  payableFrom: Ymd;
  /** 受給期間の終わり（原則、離職の翌日から1年） */
  periodEnd: Ymd;
  outsideParams: boolean;
}

export class UnemploymentError extends Error {}

const ageKey = (age: number) =>
  age < 30 ? "under30" : age < 45 ? "a30to44" : age < 60 ? "a45to59" : "a60to64";

/** 基本手当日額（1円未満切り捨て） */
export function benefitDaily(wageDaily: number, age: number): number {
  const k = ageKey(age);
  const w = Math.min(wageDaily, P.wageCap[k]);
  if (w < P.wageFloor) return P.benefitFloor;
  if (w < P.slideFrom) return Math.floor((w * 8) / 10);
  if (age < 60) {
    if (w > P.slideToUnder60) return Math.min(Math.floor(w / 2), P.benefitCap[k]);
    const y = 0.8 * w - 0.3 * ((w - P.slideFrom) / (P.slideToUnder60 - P.slideFrom)) * w;
    return Math.floor(y + 1e-6);
  }
  if (w > P.slideTo60s) return Math.min(Math.floor((w * 45) / 100 + 1e-6), P.benefitCap[k]);
  const a = 0.8 * w - 0.35 * ((w - P.slideFrom) / (P.slideTo60s - P.slideFrom)) * w;
  const b = 0.05 * w + P.slideTo60s * 0.4;
  return Math.floor(Math.min(a, b) + 1e-6);
}

const GENERAL: Record<Tenure, number> = { m6: 90, y1: 90, y5: 90, y10: 120, y20: 150 };
const SPECIAL: [number, Record<Tenure, number | null>][] = [
  [30, { m6: 90, y1: 90, y5: 120, y10: 180, y20: null }],
  [35, { m6: 90, y1: 120, y5: 180, y10: 210, y20: 240 }],
  [45, { m6: 90, y1: 150, y5: 180, y10: 240, y20: 270 }],
  [60, { m6: 90, y1: 180, y5: 240, y10: 270, y20: 330 }],
  [65, { m6: 90, y1: 150, y5: 180, y10: 210, y20: 240 }],
];

export function benefitDays(age: number, tenure: Tenure, special: boolean): number {
  if (!special) return GENERAL[tenure];
  const row = SPECIAL.find(([under]) => age < under)!;
  const d = row[1][tenure];
  if (d === null) throw new UnemploymentError("30歳未満で加入20年以上の組み合わせはありません。年齢と期間を確かめてください。");
  return d;
}

export function calcUnemployment(i: UnemploymentInput): UnemploymentResult {
  if (!(i.age >= 15 && i.age <= 100)) throw new UnemploymentError("年齢を入れてください。");
  if (i.age >= 65) throw new UnemploymentError("65歳以上で退職した方は、別の制度（高年齢求職者給付金）になります。ハローワークで確認してください。");
  if (!(i.monthlyWage >= 10_000 && i.monthlyWage <= 10_000_000)) throw new UnemploymentError("月の給料は、1万円以上で入れてください。");
  if (i.reason === "self" && i.tenure === "m6")
    throw new UnemploymentError("自己都合で退職した場合は、原則として、離職前の2年間に雇用保険の加入期間が12か月以上必要です。病気や家族の介護など、正当な理由がある場合は6か月以上で対象になることがあります。");

  const contractAsSpecial = i.reason === "contract" && i.retireDate <= P.specialReasonUntil;
  const special = i.reason === "company" || contractAsSpecial;
  const wageDaily = Math.floor((i.monthlyWage * 6) / 180);
  const daily = benefitDaily(wageDaily, i.age);
  const days = benefitDays(i.age, i.tenure, special);
  const restrictionMonths = i.reason === "self" ? (i.repeated ? 3 : 1) : 0;
  const assumedApply = addDays(i.retireDate, 10);
  const afterWait = addDays(assumedApply, 7); // 手続きした日を含めて7日が待期
  return {
    wageDaily,
    benefitDaily: daily,
    capped: wageDaily > P.wageCap[ageKey(i.age)],
    days,
    total: daily * days,
    per28days: daily * 28,
    restrictionMonths,
    assumedApply,
    payableFrom: restrictionMonths ? addMonths(afterWait, restrictionMonths) : afterWait,
    // 離職の翌日から1年間（330日の人は30日延びる）
    periodEnd: addDays(addMonths(addDays(i.retireDate, 1), 12), days === 330 ? 29 : -1),
    outsideParams: i.retireDate > P.validUntil,
  };
}
