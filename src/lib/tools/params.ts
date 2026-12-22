/**
 * 計算ツールで使う「毎年変わる数字」はすべてこのファイルに置く。
 * 更新はここだけでよい。`npm run check:params` が期限切れを知らせる。
 */
export interface ParamSource {
  label: string;
  url: string;
}

export const UNEMPLOYMENT = {
  label: "令和8年8月1日からの額",
  validFrom: "2026-08-01",
  /** 基本手当日額は毎年8月1日に改定される */
  validUntil: "2027-07-31",
  checkedAt: "2026-12-22",
  /** 給付率80%の下限（賃金日額） */
  wageFloor: 3203,
  benefitFloor: 2562,
  /** ここから給付率が下がり始める */
  slideFrom: 5480,
  /** 60歳未満で給付率が50%になる賃金日額 */
  slideToUnder60: 13490,
  /** 60〜64歳で給付率が45%になる賃金日額 */
  slideTo60s: 12120,
  wageCap: { under30: 14900, a30to44: 16540, a45to59: 18220, a60to64: 17400 },
  benefitCap: { under30: 7450, a30to44: 8270, a45to59: 9110, a60to64: 7830 },
  /** 雇止めなど（特定理由離職者の範囲1）を特定受給資格者と同じ日数にする措置の期限 */
  specialReasonUntil: "2027-03-31",
  sources: [
    { label: "厚生労働省「雇用保険の基本手当日額の変更（令和8年8月1日から）」", url: "https://www.mhlw.go.jp/content/11607000/001729233.pdf" },
    { label: "厚生労働省「基本手当日額の計算式及び金額」", url: "https://www.mhlw.go.jp/content/001726934.pdf" },
    { label: "ハローワークインターネットサービス「基本手当の所定給付日数」", url: "https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html" },
    { label: "ハローワークインターネットサービス「基本手当について」", url: "https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html" },
    { label: "群馬労働局「給付制限期間が原則1か月となります」", url: "https://jsite.mhlw.go.jp/gunma-roudoukyoku/content/contents/002182062.pdf" },
  ] as ParamSource[],
} as const;

export const RETIREMENT_TAX = {
  label: "令和8年4月1日現在の法令",
  validFrom: "2026-01-01",
  /** 税制改正は毎年4月ごろに確定する。翌年春に見直す */
  validUntil: "2027-12-31",
  checkedAt: "2026-12-22",
  /** [上限, 税率%, 控除額] */
  brackets: [
    [1_950_000, 5, 0],
    [3_300_000, 10, 97_500],
    [6_950_000, 20, 427_500],
    [9_000_000, 23, 636_000],
    [18_000_000, 33, 1_536_000],
    [40_000_000, 40, 2_796_000],
    [Infinity, 45, 4_796_000],
  ] as [number, number, number][],
  /** 復興特別所得税など。令和9年に防衛特別所得税ができても合計は2.1%のまま */
  surtaxPermille: 1021,
  sources: [
    { label: "国税庁 No.1420「退職金を受け取ったとき（退職所得）」", url: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1420.htm" },
    { label: "国税庁 No.2732「退職手当等に対する源泉徴収」", url: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2732.htm" },
    { label: "国税庁「退職所得の源泉徴収税額の速算表」", url: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2732_besshi.htm" },
    { label: "広島市「退職所得に対する住民税のあらまし」", url: "https://www.city.hiroshima.lg.jp/living/zei/1006016/1025580/1019099.html" },
  ] as ParamSource[],
} as const;

export const HOLIDAYS = {
  label: "2026年・2027年の国民の祝日",
  validFrom: "2026-01-01",
  /** 翌々年分は毎年2月に官報で公表される */
  validUntil: "2027-12-31",
  checkedAt: "2026-12-22",
  days: [
    "2026-01-01", "2026-01-12", "2026-02-11", "2026-02-23", "2026-03-20", "2026-04-29",
    "2026-05-03", "2026-05-04", "2026-05-05", "2026-05-06", "2026-07-20", "2026-08-11",
    "2026-09-21", "2026-09-22", "2026-09-23", "2026-10-12", "2026-11-03", "2026-11-23",
    "2027-01-01", "2027-01-11", "2027-02-11", "2027-02-23", "2027-03-21", "2027-03-22",
    "2027-04-29", "2027-05-03", "2027-05-04", "2027-05-05", "2027-07-19", "2027-08-11",
    "2027-09-20", "2027-09-23", "2027-10-11", "2027-11-03", "2027-11-23",
  ],
  sources: [
    { label: "内閣府「国民の祝日について」", url: "https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html" },
    { label: "茨城労働局「やめたいのにダメと言われて困ってる」", url: "https://jsite.mhlw.go.jp/ibaraki-roudoukyoku/yokuaru_goshitsumon/shurouchu/worker_d/qa_wyametai.html" },
    { label: "日本年金機構「月の途中で退職したときの保険料」", url: "https://www.nenkin.go.jp/section/faq/kounen/hihokensha/20140902-01.html" },
    { label: "日本年金機構「国民年金に加入するための手続き」", url: "https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html" },
    { label: "厚生労働省「国民健康保険の加入・脱退について」", url: "https://www.mhlw.go.jp/stf/newpage_21539.html" },
    { label: "協会けんぽ「任意継続の加入条件について」", url: "https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/002/index.html" },
  ] as ParamSource[],
} as const;
