# レビュー観点のパック

レビュー観点は、層ごとにファイルを分けて管理する。ツールの画面では領域で技術パックを探し、有効にしたパックの観点だけが表示される（共通の観点は常に表示）。

| 層 | 入れるもの | 例 |
| --- | --- | --- |
| 共通の原則 | どのプロジェクトにも当てはまる正しさ・安全性・保守性・調べ方 | `principles.js`、`research.js` |
| アーキテクチャ | 構成に応じて必要になる観点 | `distributed.js` |
| 技術 | 言語・ライブラリ・ミドルウェアごとの落とし穴 | `go.js`、`gorm.js`、`mysql.js`、`graphql.js`、`aws.js`、`aws-networking.js`、`aws-security.js`、`aws-database.js`、`aws-compute.js`、`aws-messaging.js`、`aws-observability.js` |
| 業務ドメイン | 台帳・決済・ロボット制御など、業務の性質から来る観点 | まだない |

プロジェクト固有の規約（AGENTS.md・ADR・PRD）はここに写さない。ツールの「プロジェクトの規約・参照する文書」欄でパスやURLを渡し、レビュー時にAIに読ませる。二重に管理すると、どちらかが古くなる。承認済みの決定を尊重するが、具体的な矛盾・安全性の問題・要件未達は指摘する。主目的に必須のパックは、その目的の間は解除できない。

## 観点の書き方

1つの観点は次の項目を持つ。`why` から `goodExample` までは、AIに渡す英文には入らない。自分でレビューするときの判断材料として画面に表示する。

| 項目 | 内容 |
| --- | --- |
| `label` | 何を確認するか（画面に表示） |
| `hint` | どんな変更のときに選ぶか（画面に表示） |
| `text` | AIに渡す英文。いつ当てはまるか・何を確かめるか・何を根拠に示すかを書く |
| `why` | なぜ重要か |
| `how` | 具体的にどう確かめるか |
| `badExample` | 問題のある設計・実装の例 |
| `goodExample` | 改善した設計・実装の例 |
| `references` | 学習用の公式資料リンク（`label`・HTTPSの`url`）。プロンプトには含めない |
| `requiresDiff` | 差分がないと確かめられない観点なら `true`（設計レビューでは選べなくなる） |
| `designText` | 設計レビュー用の英文。あれば `requiresDiff` でも設計レビューで選べる |

`requireDetails: true` のパックでは、`why`・`how`・`badExample`・`goodExample` が必須になる。新しいパックは `true` で作る。`requireReferences: true` のパックでは全観点に学習用の参考リンクが必要。

## 実際のレビューから観点を育てる

レビューで見つかった問題は、その技術やプロジェクトに固有の話で終わらせず、どんな変更でも起きうる形に言い換えてから観点にする。

例: ロボットに動作を要求してから結果を保存していたため、保存前に止まると動作した事実が失われた。これを「外部に副作用を起こす処理では、記録と副作用の間で止まった場合と、結果が分からない場合の扱いを確かめる」と言い換えると、決済・メール送信・外部APIにも使える（`distributed.js` の `dist-unknown-outcome`）。

## パックを追加する手順

1. `checks/` に新しいファイルを作り、既存のパックと同じ形で `window.prReviewPacks` に追加する。
2. `pr-review-config.js` の `expectedPacks` にIDを追加し、`pr-review.html` に `<script src="./checks/ファイル名.js" defer></script>` を追加する。任意パックの場合は `review.packDomains` に既存の領域IDを1つ以上付ける。
3. 必要なら `pr-review-config.js` の `changeTypes` に、`pack` を付けた変更の種類を追加する。共通の変更種別は技術非依存の `checks` / `designChecks` を持ち、技術固有の補足は `technologyChecks` に分離する。共通の観点は3つを目安にし、技術固有の補足を含めて8件を超える場合は画面の警告で絞る。
4. `node english/validate-pr-review-config.js` と `node --test english/tests/pr-review.test.mjs` を実行する。

## AWS Networkingの使い方

AWS・CDKはアーキテクチャ全体を確認するパック、AWS Networkingは通信経路を深掘りする独立パック。ネットワーク変更だけなら後者のみを選択できる。両方を選んだ場合も同じ指摘は重複報告しない。詳細な学習手順は [AWS Networkingの読み解き方](aws-networking-guide.md) を参照。

## AWS Securityの使い方

AWS SecurityはIAM・認証・認可・鍵・秘密・監査の詳細を扱う独立パック。AWS Networkingは通信の成立、AWS Securityは主体と操作の許可を確認する。両方を選んでも同じ指摘を重複報告しない。学習手順は [AWS Securityの読み解き方](aws-security-guide.md) を参照。

## AWS DatabaseとAWS Computeの使い方

DBの選択・性能・整合性はAWS Database、ECS/Lambda/EC2の実行・スケール・停止はAWS Computeを選ぶ。両方に関わる変更は同時に選び、下流の容量や接続予算を照合する。学習手順と計算例は [DBとComputeの因果関係](aws-database-compute-guide.md) を参照。一般のSQLやORM固有のレビューは既存パックを必要に応じて併用する。

## AWS MessagingとAWS Observabilityの使い方

配送・再試行・非同期処理はMessaging、測定・原因調査・復旧証拠はObservabilityを選ぶ。両方に関わる変更では業務完了を共通の判断軸とする。[非同期処理と監視の因果関係](aws-messaging-observability-guide.md) に練習例を記載。

## 領域（Domain）と技術パックの区別

`review.domains` は画面のナビゲーション分類、`review.packDomains` は任意パックIDと複数の領域IDの対応。層（layer）や業務ドメインとは別の軸。パックと観点IDは一元管理し、領域ごとに複製しない。例えば AWS Database は Infrastructure・Backend・Database・Distributed Systems から探せる。

領域を複数選んだ場合は和集合（OR）を表示する。領域が未選択なら全領域を表示。絞り込みはパックの有効化、変更種別、手動選択、生成プロンプトには作用しない。有効な対象外パックは別欄に表示し、明示的に解除できる。主目的に必須のパックは解除できない。解除したパックに対する手動選択・変更種別は再有効化時に復元する既存の挙動を維持する。

共有URLの `domains` は任意の画面表示設定。旧URLは全領域表示で、既存の `packs`・`types`・`add`・`remove` の意味を変えない。FrontendやEdge / Roboticsは関連パックへの入口であり、専用レビュー観点が完成したことを意味しない。

## 関係グラフと学習探索

`review-graph.js` は既存の定義を読み、領域・パック・観点・変更種別・目的・公式資料を型付きノードとして索引化する。型とIDの組で同一性を区別する（変更種別と観点が同じIDでも別ノード）。関係は定義から生成し、両方向をたどれる。資料は記載URLの完全一致で共有し、別のラベルは検索用の別名にする。URLの断片やクエリは維持する。変更種別との関係は全段階の和集合、実際のおすすめ選択は従来の段階・有効パック・手動指定のルールを維持する。共通パックは領域を問わず利用できるため、特定領域への分類は不要。

画面の「関連情報をたどる・学習する」は読み取り専用。パックの有効化も観点の選択も変更しない。探索位置・検索語は共有URLには含めない。検索から関連ノードを開き、前の項目に戻れる。関連は明示された定義に基づくため、共通の資料を参照するだけで意味上の依存や因果を推定しない。障害事例や設計原則への独立した関連は、構造化データがある時に追加する。

静的サイトにGraphQLサーバーは導入しない。型付きの関係と双方向の探索を、必要最小限のJavaScriptで実現する。単体テストは `node --test english/tests/review-graph.test.cjs`。
