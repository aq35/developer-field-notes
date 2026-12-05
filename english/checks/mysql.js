// Review checks: MySQL. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "mysql",
  "layer": "technology",
  "label": "MySQL",
  "description": "クエリ・インデックス・マイグレーション",
  "defaultEnabled": true,
  "groups": [
    {
      "label": "MySQL",
      "checks": [
        {
          "id": "mysql-query-count",
          "label": "GoからのSQL実行回数・一括取得／更新",
          "text": "Check how many SQL statements the changed Go path executes per request or job and how the count scales with input size. Look for queries in loops, repeated lookups, or per-row writes that could be removed or batched. If there is a material opportunity, suggest one concrete alternative and compare the before and after query counts for a representative input using SQL logs, traces, or clearly labeled estimates. Check that the alternative preserves behavior, transaction boundaries, and failure handling without excessive data loading or lock duration.",
          "hint": "ループ内のクエリや件数に比例する処理があるとき",
          "requiresDiff": true
        },
        {
          "id": "mysql-query",
          "label": "実行計画・インデックス・ロック",
          "text": "For changed queries on request paths or large tables, check whether the WHERE, JOIN, and ORDER BY columns can use an existing or added index, and whether locking reads or range updates could lock more rows than intended under the isolation level in use. Ask for EXPLAIN output on representative data when the diff alone cannot establish the impact.",
          "hint": "大きいテーブルや頻繁に呼ばれる経路のクエリを変えたとき",
          "requiresDiff": true,
          "designText": "For planned queries on large tables or frequently called paths, check that the design identifies the indexes they need and the expected number of rows read and locked."
        },
        {
          "id": "mysql-migration",
          "label": "スキーマ変更・移行順序・切り戻し",
          "text": "Check schema migration order, whether DDL on large tables runs online or blocks writes, compatibility with old and new application versions during rollout, and rollback feasibility. Flag destructive changes, such as dropping or renaming a column, released together with the code that stops using it; these usually belong in a later release.",
          "hint": "マイグレーションファイルを追加・変更したとき"
        },
        {
          "id": "mysql-migration-unit",
          "label": "マイグレーションの単位が機能・変更目的と対応しているか",
          "text": "Check that each schema migration corresponds to one feature or change purpose in this PR, so it can be applied and rolled back with the code that uses it. Flag migrations that bundle unrelated tables or purposes, and schema changes this PR's code does not use. Don't ask for a split when changes must be applied together or when one feature is intentionally spread across releases.",
          "hint": "マイグレーションを追加したとき（特に複数あるとき）"
        },
        {
          "id": "mysql-backfill",
          "label": "既存データの移行・バックフィルの安全性",
          "text": "If the change updates or migrates existing rows, check how the target rows are selected, whether the job can be re-run or resumed after a partial failure without corrupting data, and whether batch size and pacing avoid long locks or replication lag. Check how rows written by the application while the job runs are handled and how completion is verified. State the assumed row count when estimating impact.",
          "hint": "既存の行を更新・移行するスクリプトやジョブがあるとき"
        }
      ]
    }
  ]
});
