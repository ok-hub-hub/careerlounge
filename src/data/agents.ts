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
