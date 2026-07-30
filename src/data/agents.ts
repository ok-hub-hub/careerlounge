export interface Agent {
  id: string;
  name: string;
  officialUrl: string;
  /** アフィリエイトリンク（ASP登録後に追加。未設定なら officialUrl にフォールバック）*/
  affiliateUrl?: string;
  note?: string;
}

export const AGENTS: Agent[] = [
  {
    id: "recruit-agent",
    name: "リクルートエージェント",
    officialUrl: "https://www.r-agent.com/",
  },
  {
    id: "doda",
    name: "doda",
    officialUrl: "https://doda.jp/",
  },
  {
    id: "mynavi-agent",
    name: "マイナビエージェント",
    officialUrl: "https://mynavi-agent.jp/",
  },
  {
    id: "bizreach",
    name: "ビズリーチ",
    officialUrl: "https://www.bizreach.jp/",
  },
  {
    id: "pasona-career",
    name: "パソナキャリア",
    officialUrl: "https://www.pasonacareer.jp/",
  },
  {
    id: "jac-recruitment",
    name: "JAC リクルートメント",
    officialUrl: "https://www.jac-recruitment.jp/",
    // ✅2026-07-30 配線（当サイト初のアフィリエイト配線）
    // アクセストレード mid=290807「JAC Recruitment」／報酬 **¥11,721**
    // （成果地点＝WEB申込後、有効求人登録(J登録)完了）。申請したその場で「提携中」＝審査待ちなし。
    //
    // ⚠️このリンクは **siteId=1157053（キャリアラウンジ）専用**。
    //   ATもA8と同じくサイト単位で発行され、申請・発行画面の既定は 1157038（ココラボ）になっている。
    //   別サイト用のリンクを流用すると計測がそのサイトに付く（＝当サイトの成果にならない）。
    //   発行コマンド: AT_SITE_ID=1157053 node ~/projects/ops/at-get-adlink.mjs 290807 <label>
    //   検証: AI Maker Lab(1157054) で同じ発行を試すと「提携承認後に…」で0本＝サイト指定が効いている証拠
    //   着地確認(2026-07-30 実HTTP): h.accesstrade.net/sp/cc → campaign-a.com/jac/ →
    //     https://www.jac-recruitment.jp/entry/02/org-04s-aa/?...utm_source=at&utm_medium=affiliate
    affiliateUrl: "https://h.accesstrade.net/sp/cc?rk=01004u2f00ossd",
  },
  {
    id: "type-agent",
    name: "type転職エージェント",
    officialUrl: "https://type.career-agent.jp/",
  },
  {
    id: "woman-type",
    name: "女の転職type",
    officialUrl: "https://woman-type.jp/",
  },
  {
    id: "direct-scout",
    name: "リクルートダイレクトスカウト",
    officialUrl: "https://directscout.recruit.co.jp/",
  },
  {
    id: "lv-rn",
    name: "レバウェル看護",
    officialUrl: "https://lv-rn.jp/",
  },
  {
    id: "mynavi-kango",
    name: "マイナビ看護師",
    officialUrl: "https://kango.mynavi.jp/",
  },
  {
    id: "nurse-jinzaibank",
    name: "ナース人材バンク",
    officialUrl: "https://www.nursejinzaibank.com/",
  },
  {
    id: "kango-roo",
    name: "看護roo",
    officialUrl: "https://www.kango-roo.com/career/",
  },
  {
    id: "iryo-de-hatarako",
    name: "ナースではたらこ",
    officialUrl: "https://iryo-de-hatarako.net/",
  },
  {
    id: "libz",
    name: "LIBZ",
    officialUrl: "https://career.libinc.co.jp/",
  },
  {
    id: "mynavi-womanwill",
    name: "マイナビ ウーマンウィル",
    officialUrl: "https://mynavi-agent.jp/womanwill/",
  },
  {
    id: "lhh",
    name: "LHH（旧Spring）",
    officialUrl: "https://www.lhh.com/jp/ja/",
  },
  {
    id: "enworld",
    name: "エンワールド",
    officialUrl: "https://www.enworld.com/",
  },
  {
    id: "robert-walters",
    name: "ロバート・ウォルターズ",
    officialUrl: "https://www.robertwalters.co.jp/",
  },
  {
    id: "michael-page",
    name: "マイケル・ペイジ",
    officialUrl: "https://www.michaelpage.co.jp/",
  },
  {
    id: "concord",
    name: "コンコード",
    officialUrl: "https://career.concords.co.jp/",
  },
  {
    id: "mynavi-eigyou",
    name: "マイナビ営業AGENT",
    officialUrl: "https://mynavi-agent.jp/eigyo/",
  },
];
