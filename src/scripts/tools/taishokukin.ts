import { calcRetirement } from "../../lib/tools/retirement";
import { $, mount, num, renderRows, renderWarnings, yen } from "./ui";

const orZero = (n: number) => (Number.isNaN(n) ? 0 : n);

mount("tk", () => {
  const amount = Math.round(num($<HTMLInputElement>("tk-amount").value) * 10_000);
  const r = calcRetirement({
    amount,
    years: Math.floor(orZero(num($<HTMLInputElement>("tk-years").value))),
    months: Math.floor(orZero(num($<HTMLInputElement>("tk-months").value))),
    officer: $<HTMLInputElement>("tk-officer").checked,
  });
  $("tk-main").textContent = yen(r.net);
  $("tk-sub").textContent = r.totalTax ? `退職金 ${yen(amount)} から、税金 ${yen(r.totalTax)} を引いた額です。` : "非課税の枠に収まるため、税金はかかりません。";
  renderRows($("tk-rows"), [
    { label: "引かれる税金", value: yen(r.totalTax), note: `所得税 ${yen(r.incomeTax)} ／ 住民税 ${yen(r.cityTax + r.prefTax)}` },
    { label: "非課税の枠", value: yen(r.deduction), note: `退職所得控除。勤続${r.serviceYears}年として計算（1年未満は切り上げ）` },
    {
      label: "税金の対象になる額",
      value: yen(r.taxable),
      note: { half: "枠を超えた分の半分（1,000円未満は切り捨て）", short: "勤続5年以下のため、枠を超えた分のうち300万円を超える部分は半分になりません", officer: "勤続5年以下の役員のため、半分にする計算は使えません" }[r.rule],
    },
    { label: "社会保険料", value: "かかりません", note: "退職のときに一度だけ支払われる退職金は、健康保険や厚生年金の保険料の対象外です。" },
  ]);
  renderWarnings($("tk-warn"), [
    `「退職所得の受給に関する申告書」を会社に出さないと、所得税として${yen(r.withoutForm)}（20.42%）が先に引かれます。出し忘れた分は確定申告で精算します。`,
  ]);
});
