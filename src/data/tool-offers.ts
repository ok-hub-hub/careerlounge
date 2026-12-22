import { AGENTS } from "./agents";

/**
 * 計算ツールの下に出す広告。提携リンク（affiliateUrl）があるものだけが表示される。
 * 新しい提携が通ったら agents.ts に affiliateUrl を入れ、ここに1件足す。
 */
const OFFERS = [
  {
    agentId: "jac-recruitment",
    /** 計算で入力された月の額面がこの額以上のときだけ出す（600万円÷12か月） */
    minMonthlyWage: 500_000,
    title: "年収600万円以上で次を考えている方へ",
    body: "JAC リクルートメントは、年収600万円以上のミドル〜ハイクラス層と、外資・グローバル求人を主に扱う転職エージェントです。経験やご希望によっては、紹介できる求人がない場合もあります。",
    reviewHref: "/articles/jac-recruitment-complete-review-2026/",
  },
];

export const activeOffers = OFFERS.flatMap(o => {
  const agent = AGENTS.find(a => a.id === o.agentId);
  return agent?.affiliateUrl ? [{ ...o, name: agent.name }] : [];
});
