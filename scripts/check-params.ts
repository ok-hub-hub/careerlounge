/**
 * 計算ツールの数字の期限を確かめる。残り45日を切ったら終了コード1。
 *   npm run check:params
 */
import { HOLIDAYS, RETIREMENT_TAX, UNEMPLOYMENT } from "../src/lib/tools/params.ts";
import { diffDays, today } from "../src/lib/tools/dates.ts";

const WARN_DAYS = 45;
const now = process.argv[2] ?? today();
let bad = 0;
for (const [name, p] of Object.entries({ 失業給付: UNEMPLOYMENT, 退職金の税金: RETIREMENT_TAX, 祝日: HOLIDAYS })) {
  const left = diffDays(now, p.validUntil);
  const ng = left < WARN_DAYS;
  if (ng) bad++;
  console.log(`${ng ? "要更新" : "OK    "} ${name}: ${p.label} ／ ${p.validUntil} まで（残り${left}日）`);
  if (ng) p.sources.forEach(s => console.log(`        ${s.label} ${s.url}`));
}
process.exit(bad ? 1 : 0);
