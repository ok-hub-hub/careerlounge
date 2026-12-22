import { addMonths, formatJa, isYmd, monthEnd, today } from "../../lib/tools/dates";
import { calcUnemployment, UnemploymentError, type Reason, type Tenure } from "../../lib/tools/unemployment";
import { $, mount, num, radio, renderRows, renderWarnings, yen } from "./ui";

const dateInput = $<HTMLInputElement>("sk-date");
if (!dateInput.value) dateInput.value = monthEnd(addMonths(today(), 2));

mount("sk", () => {
  const reason = (radio("sk-reason") || "self") as Reason;
  $("sk-repeat-wrap").hidden = reason !== "self";
  if (!isYmd(dateInput.value)) throw new UnemploymentError("退職日を入れてください。");
  const wage = num($<HTMLInputElement>("sk-wage").value) * 10_000;
  const r = calcUnemployment({
    age: Math.floor(num($<HTMLInputElement>("sk-age").value)),
    monthlyWage: Math.round(wage),
    tenure: $<HTMLSelectElement>("sk-tenure").value as Tenure,
    reason,
    retireDate: dateInput.value,
    repeated: reason === "self" && $<HTMLInputElement>("sk-repeat").checked,
  });

  $("sk-main").textContent = `約${yen(r.per28days)}`;
  $("sk-sub").textContent = `1日 ${yen(r.benefitDaily)} × 28日分。4週間ごとの認定のたびに受け取る額の目安です。`;
  renderRows($("sk-rows"), [
    { label: "1日あたりの額", value: yen(r.benefitDaily), note: `賃金日額 ${yen(r.wageDaily)}（月の額面×6か月÷180日）をもとに計算${r.capped ? "。年齢ごとの上限額にあたっています" : ""}` },
    { label: "もらえる日数", value: `最大 ${r.days}日` },
    { label: "合計の目安", value: `最大 ${yen(r.total)}`, note: "すべての日数を受け取った場合。税金はかかりません。" },
    {
      label: "支給の対象になる日",
      value: `${formatJa(r.payableFrom)} ごろから`,
      note: `${formatJa(r.assumedApply)}（退職の10日後）に手続きした場合。待期7日${r.restrictionMonths ? `＋給付制限${r.restrictionMonths}か月` : "のみ（給付制限なし）"}。実際の振り込みは、その後の認定日から数日後です。`,
    },
    { label: "受け取れる期限", value: `${formatJa(r.periodEnd)} まで`, note: "原則、退職の翌日から1年。過ぎると日数が残っていても受け取れません。" },
  ]);

  const warn: string[] = [];
  if (r.outsideParams) warn.push("退職日が2027年8月以降のため、金額は改定で変わる見込みです。");
  if (reason === "contract")
    warn.push(
      dateInput.value <= "2027-03-31"
        ? "契約の更新を希望したのに更新されなかった場合の日数です。会社都合と同じ日数になる特例は、2027年3月31日までの退職が対象です。"
        : "会社都合と同じ日数になる特例は2027年3月31日までの退職が対象のため、自己都合と同じ日数で計算しています。"
    );
  renderWarnings($("sk-warn"), warn);

  // 年収600万円以上を主な対象とするエージェントの広告は、その目安に近い人にだけ出す
  document.querySelectorAll<HTMLElement>("#sk-next [data-min-wage]").forEach(el => (el.hidden = wage < +el.dataset.minWage!));
});
