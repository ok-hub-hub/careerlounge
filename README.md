# キャリアラウンジ

`careerlounge.jp` の転職メディア Astro サイトです。転職エージェント・転職サイトを、年代・業界・職種を横断して比較する編集記事を掲載しています。

- **ドメイン**：[careerlounge.jp](https://careerlounge.jp)
- **テーマ**：転職エージェント比較（ハイクラス・ITエンジニア・営業・第二新卒・外資・看護師など）
- **運営**：AI Maker Lab（岡田 廉士）

## 現在の状態（2026-07-05 復元）

2026-06 頃に一時的に固定費見直しLP（固定費リセットナビ）として運用されていましたが、
2026-07-05 に転職メディア版へ復元しました。固定費LPの資産は以下に保存済みです。

```text
/Users/renshi/Desktop/Development/fixed-cost-reset-lp/
```

復元元の転職記事・カテゴリページ・データは以下から取り込みました。

```text
/Users/renshi/Desktop/Development/careerlounge-legacy-career-content
```

## コンテンツ構成

- トップページ：カテゴリ導線 + 注目記事
- カテゴリページ：ITエンジニア / ハイクラス（年収700万円超） / 20代 / 30代 / 40代
- 記事：転職エージェント完全レビュー・比較ランキング・お役立ち記事 計28本
- `src/data/agents.ts`：掲載エージェント一覧（`/go/{id}/` 経由でリダイレクト、`affiliateUrl` 未設定時は `officialUrl` にフォールバック）
- 法務6ページ：about / privacy / terms / pr-disclosure / disclaimer / contact / editorial-team

## 計測タグ

- Google Analytics 4：`G-XB7BHB8PMN`（`.env.production` の `PUBLIC_GA_MEASUREMENT_ID` 経由）
- Microsoft Clarity：`wtgz49wfn4`
- アフィリエイトリンク（`rel=sponsored/nofollow`）クリックは GA4 `affiliate_click` イベントとして計測

## 技術スタック

- Astro v5 + TypeScript
- Tailwind CSS v4（vite プラグイン）
- `@astrojs/sitemap`

## コマンド

```bash
npm run build
npm run dev
```

## デプロイ

Cloudflare Pages へ wrangler 直接アップロード方式。デプロイはこのリポジトリ作業とは別工程で実施する。
