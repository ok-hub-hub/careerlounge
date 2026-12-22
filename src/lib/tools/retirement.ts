import { RETIREMENT_TAX as P } from "./params.ts";

export interface RetirementInput {
  amount: number;
  years: number;
  months: number;
  /** 役員としての退職金か */
  officer: boolean;
}

export interface RetirementResult {
  serviceYears: number;
  deduction: number;
  taxable: number;
  rule: "half" | "short" | "officer";
  incomeTax: number;
  cityTax: number;
  prefTax: number;
  totalTax: number;
  net: number;
  /** 申告書を出さなかった場合に天引きされる所得税（20.42%） */
  withoutForm: number;
}

export class RetirementError extends Error {}

export const deductionFor = (serviceYears: number): number =>
  serviceYears <= 20 ? Math.max(400_000 * serviceYears, 800_000) : 8_000_000 + 700_000 * (serviceYears - 20);

export function incomeTaxFor(taxable: number): number {
  const [, rate, minus] = P.brackets.find(([max]) => taxable <= max)!;
  const base = (taxable * rate) / 100 - minus;
  return Math.floor((base * P.surtaxPermille) / 1000 + 1e-6);
}

export function calcRetirement(i: RetirementInput): RetirementResult {
  if (!(i.amount > 0 && i.amount <= 1_000_000_000)) throw new RetirementError("退職金の額を入れてください。");
  if (!(i.years >= 0 && i.years <= 60 && i.months >= 0 && i.months <= 11) || i.years + i.months === 0)
    throw new RetirementError("勤めた期間を入れてください（1年未満は月だけでかまいません）。");

  const serviceYears = i.years + (i.months > 0 ? 1 : 0); // 1年未満は切り上げ
  const deduction = deductionFor(serviceYears);
  const over = Math.max(i.amount - deduction, 0);
  let rule: RetirementResult["rule"] = "half";
  let income = over / 2;
  if (serviceYears <= 5 && i.officer) {
    rule = "officer";
    income = over;
  } else if (serviceYears <= 5 && over > 3_000_000) {
    rule = "short";
    income = 1_500_000 + (over - 3_000_000);
  }
  const taxable = Math.floor(income / 1000) * 1000;
  const incomeTax = taxable ? incomeTaxFor(taxable) : 0;
  const cityTax = Math.floor((taxable * 6) / 100 / 100) * 100;
  const prefTax = Math.floor((taxable * 4) / 100 / 100) * 100;
  const totalTax = incomeTax + cityTax + prefTax;
  return {
    serviceYears, deduction, taxable, rule, incomeTax, cityTax, prefTax, totalTax,
    net: i.amount - totalTax,
    withoutForm: Math.floor((i.amount * 2042) / 10000),
  };
}
