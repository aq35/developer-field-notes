// Review checks: GORM. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "gorm",
  "layer": "technology",
  "label": "GORM",
  "description": "GORMのクエリ・トランザクション・暗黙の処理",
  "defaultEnabled": true,
  "groups": [
    {
      "label": "GORM",
      "checks": [
        {
          "id": "gorm-writes",
          "label": "検索・更新条件、ゼロ値、更新対象",
          "text": "For changed GORM queries and writes, work out the SQL they generate and the rows they affect. Check how the update method treats zero values and omitted fields (for example, Updates with a struct skips zero values, while Save writes every field and inserts a new row when the primary key is zero), and that conditions built from optional inputs cannot widen the query to unintended rows.",
          "hint": "GORMで更新・削除・検索条件を変えたとき",
          "requiresDiff": true
        },
        {
          "id": "gorm-defaults",
          "label": "DBのデフォルト値・未設定とゼロ値・GORMの暗黙の処理",
          "hint": "GORMのモデル定義やCreate・Saveを変えたとき",
          "requiresDiff": true,
          "text": "Check whether nil, zero values, and empty strings are distinguished where the business rules need it. A field with a default tag is omitted from INSERT when it holds the zero value, so false or 0 cannot be stored without a pointer or a sql.Null type, and values set by the database may not be reflected in the struct after Create. Check for implicit behavior that changes the SQL that runs, such as hooks, automatic saving of associations, and the default transaction."
        },
        {
          "id": "gorm-tx",
          "label": "トランザクション境界・ロールバック",
          "text": "Check that operations meant to be atomic all use the transaction handle rather than the outer DB handle, including inside helper and repository functions. Check that every error path rolls back, that external calls or message publishing inside the transaction cannot leave other systems out of step after a rollback, and that the transaction does not hold locks while waiting on slow work.",
          "hint": "複数の書き込みをまとめて成功・失敗させたいとき",
          "requiresDiff": true,
          "designText": "Check that the design identifies which operations must succeed or fail together, and where the transaction boundary sits relative to external calls and message publishing."
        },
        {
          "id": "gorm-loading",
          "label": "関連データ取得・Preload・N+1",
          "text": "For changed associations and list paths, check for queries executed once per parent row (N+1), Preload or Joins that load rows or columns the response does not use, and association conditions applied where intended.",
          "hint": "関連データの取得や一覧の取得を変えたとき",
          "requiresDiff": true
        }
      ]
    }
  ]
});
