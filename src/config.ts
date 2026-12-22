export const SITE = {
  name: "キャリアラウンジ",
  title: "キャリアラウンジ — 転職エージェント比較・転職メディア",
  description:
    "転職エージェント・転職サイトを、年代・業界・職種を横断して比較する転職メディア。ハイクラス・IT・営業・第二新卒・外資など、実際の公開情報をもとに編集部が整理します。",
  url: "https://careerlounge.jp",
  domain: "careerlounge.jp",
  siteCode: "careerlounge",
  author: "AI Maker Lab",
  ownerName: "岡田 廉士",
  email: "contact@careerlounge.jp",
  launchedYear: 2026,
} as const;

export const NAV = [
  { label: "トップ", href: "/" },
  { label: "ITエンジニア", href: "/categories/it-engineer/" },
  { label: "ハイクラス", href: "/categories/by-income/high-class/" },
  { label: "20代", href: "/categories/by-age/20s/" },
  { label: "30代", href: "/categories/by-age/30s/" },
  { label: "計算ツール", href: "/tools/" },
] as const;

export const ORGANIZATION = {
  name: "キャリアラウンジ編集部",
  url: "https://careerlounge.jp/about/",
  description:
    "キャリアラウンジの編集・運営を担うチーム。各転職エージェントの公式公開情報を確認し、ステマ規制・職業安定法に準拠した広告表示を行う。",
  foundingDate: "2026-05-16",
  knowsAbout: [
    "転職エージェント比較",
    "ITエンジニア転職",
    "ハイクラス転職",
    "第二新卒・20代転職",
    "外資・グローバル転職",
    "営業職転職",
    "看護師転職",
  ],
  editorialPolicyUrl: "https://careerlounge.jp/about/",
} as const;

export const EDITORIAL_POLICY = {
  sourcePolicy:
    "各転職エージェントの公式サイト公開情報を確認します。求人数・料金・サービス内容は変わるため、登録前に公式サイトで最新条件を確認するよう案内します。",
  reviewPolicy:
    "編集部が公式公開情報・公開口コミサイトの要約をもとに強み・弱み・向く人を整理します。PR・アフィリエイト関係はリンク近くとページ内で明示します。",
  yMyLPolicy:
    "転職・年収に関わる領域として、必ず転職できる・必ず年収が上がる等の断定を避け、個別の職務経歴・希望条件により結果が異なる旨を明示します。",
  updatedAt: "2026-07-05",
} as const;

export const ANALYTICS = {
  gaMeasurementId: import.meta.env.PUBLIC_GA_MEASUREMENT_ID || "",
  searchConsoleVerification:
    import.meta.env.PUBLIC_SEARCH_CONSOLE_VERIFICATION || "",
} as const;
