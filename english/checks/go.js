// Review checks: Go. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "go",
  "layer": "technology",
  "label": "Go",
  "description": "Goのcontext・goroutine・リソース",
  "defaultEnabled": true,
  "groups": [
    {
      "label": "Go",
      "checks": [
        {
          "id": "go-context",
          "label": "context・タイムアウト・エラーの伝播",
          "text": "Check that changed code passes the caller's context to database, network, and other long-running calls instead of starting from context.Background, and that a timeout bounds any external call that could block. Check that wrapped errors identify the failed operation and still match errors.Is or errors.As where callers depend on them.",
          "hint": "DB・外部APIを呼ぶGoコードを変更したとき",
          "requiresDiff": true
        },
        {
          "id": "go-concurrency",
          "label": "goroutine・共有状態・後片付け",
          "text": "If the change starts goroutines, check that each one ends on success, error, and cancellation without leaking, that shared state is synchronized, and that errors from goroutines reach the caller.",
          "hint": "goroutineやチャネルを追加したとき",
          "requiresDiff": true
        },
        {
          "id": "go-resources",
          "label": "リソースの解放・DB接続プールの設定",
          "hint": "DB接続・ファイル・HTTPレスポンスを扱うコードや接続設定を変えたとき",
          "requiresDiff": true,
          "text": "Check that resources opened by changed code, such as sql.Rows, transactions, HTTP response bodies, and files, are closed on every path, including errors and early returns. For changes to connection pool settings, check that maximum open connections and connection lifetimes fit the limits of the database or proxy across all running instances."
        }
      ]
    }
  ]
});
