// Review checks: 共通（設計・バックエンド・テスト）. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "principles",
  "layer": "principles",
  "label": "共通（設計・バックエンド・テスト）",
  "alwaysOn": true,
  "groups": [
    {
      "label": "詳細設計・PRスコープ",
      "heading": "Design and PR scope",
      "checks": [
        {
          "id": "why",
          "label": "なぜ変更するのか・なぜこの方針か",
          "text": "Check whether the PR description or design document explains the problem being solved, the constraints that apply, and why this approach fits them. Flag a missing explanation only when it prevents judging the change.",
          "hint": "PR全般。説明が足りないと、ほかの観点も判断しにくい"
        },
        {
          "id": "alignment",
          "label": "設計・実装が変更理由と受け入れ条件に応えているか",
          "text": "Trace the stated reason and acceptance criteria to the design or implementation under review. Flag concrete mismatches and gaps in how they are verified.",
          "hint": "要件や受け入れ条件があるPR全般"
        },
        {
          "id": "scope",
          "label": "PRの範囲・依存する変更・分割の妥当性",
          "text": "Check whether the proposed or implemented changes fit the stated scope. Flag unrelated work, and changes this one depends on that are missing or not yet merged, such as migrations, configuration, or changes in other repositories. Suggest a split only if the parts can be reviewed and delivered safely on their own.",
          "hint": "差分が大きい、または目的外の変更が混ざっていそうなとき"
        },
        {
          "id": "removals",
          "label": "削除の理由・必要な挙動の消失・不要物の残り",
          "text": "Tie each material removal to the stated reason for this change. Check remaining callers, tests, and contracts before concluding that something is safe to remove. Flag behavior lost without a stated reason and material leftovers made obsolete by this change. If the result of merging into the target branch is available, compare it with the target branch to spot changes lost during conflict resolution.",
          "hint": "コード・機能・設定を削除するとき"
        },
        {
          "id": "complexity",
          "label": "目的に対して実装・運用が複雑すぎないか",
          "text": "Flag complexity or operating cost introduced by this PR only when it materially outweighs the stated benefit. Mention at most one simpler approach that meets the same constraints.",
          "hint": "新しい仕組みや依存を足すとき"
        },
        {
          "id": "layering",
          "label": "依存の向き・レイヤー間の責務",
          "hint": "新しいパッケージや層をまたぐ呼び出しを追加したとき",
          "text": "Check whether new dependencies between packages or layers follow the project's intended direction, for example whether domain logic now depends on transport, database, or framework code, and whether the change introduces a circular dependency. Report this only when it makes the change harder to test or modify."
        },
        {
          "id": "schema-access-design",
          "label": "仕様からスキーマ設計・データアクセスパターンを説明できるか",
          "text": "For changed use cases, trace the requirements to the reads and writes they require, the affected database schema, and any related GraphQL operations. Check whether ownership, relationships, keys and constraints follow from the requirements, and whether the design identifies relevant filters, ordering, expected volumes, and update boundaries. Flag missing details only when they prevent a decision about correctness or cost.",
          "hint": "テーブル設計や読み書きのパターンを決めるとき"
        }
      ]
    },
    {
      "label": "バックエンド共通",
      "heading": "Backend behavior",
      "checks": [
        {
          "id": "regression",
          "label": "既存機能の退行・テスト漏れ",
          "text": "Identify existing behavior this change could alter, such as other callers of changed functions, default values, and error handling, and check whether existing or planned tests cover it. Prioritize failure and boundary cases with observable impact.",
          "hint": "既存機能に手を入れるPR全般"
        },
        {
          "id": "authz",
          "label": "認証・認可・テナント境界",
          "hint": "データの参照・更新権限やテナントに関わる変更のとき",
          "text": "For data this change reads or writes, identify who may access it, and check that authentication, authorization, and tenant or ownership filters are enforced on every path, including list queries, bulk operations, background jobs, and IDs supplied by the client. Flag any path where a user could reach another tenant's data or raise their own privileges."
        },
        {
          "id": "retries",
          "label": "リトライ・二重実行・部分失敗",
          "text": "Where the change writes data, calls another service, or publishes messages, identify what a client, job runner, or message consumer may retry. Check whether a repeated request or a failure partway through leaves duplicate records, lost updates, or state that disagrees across systems, and whether an idempotency key, unique constraint, or compensating step prevents it. Cite the operation and describe the sequence of events that causes the problem.",
          "hint": "書き込み・外部API呼び出し・メッセージ送信があるとき"
        },
        {
          "id": "failure-modes",
          "label": "依存先の障害・タイムアウト時の挙動と復旧",
          "hint": "DB・外部API・キューなどに依存する処理を変えたとき",
          "text": "For dependencies the changed code calls, such as the database, external APIs, or queues, check what happens when they are slow, unavailable, or return errors: whether timeouts and retries are bounded, whether failures reach the caller instead of being silently ignored, and whether retries or waiting requests can overload the dependency or exhaust connections. Check that such a failure can be detected and recovered from, for example by re-running a job."
        },
        {
          "id": "scale-growth",
          "label": "データ量・利用者数の増加に伴う負荷",
          "hint": "件数・テナント数・利用者数に比例して増える処理があるとき",
          "text": "Identify work in the changed code that grows with data volume, the number of users or tenants, or the event rate, such as full scans, unbounded result sets, fan-out to subscribers, or external calls per item. Estimate its behavior at current and expected scale with stated assumptions, and flag growth that can exceed timeouts, memory, connection limits, or cost budgets."
        },
        {
          "id": "concurrent-invariants",
          "label": "業務ルール・状態遷移を同時実行でも守れるか",
          "text": "Where independent requests or jobs can update the same data, identify the business rules, including allowed state transitions, that must hold under concurrent writes. Check whether database constraints, conditional updates, or the chosen transaction and locking strategy enforce those rules. Cite the affected write path and identify a missing concurrency test when it would verify the rule.",
          "hint": "同じデータを複数のリクエストやジョブが更新しうるとき"
        },
        {
          "id": "input-sensitive-data",
          "label": "入力検証・機密情報や個人情報の露出",
          "text": "For new or changed inputs, check validation of type, range, and size where untrusted data enters, and safe use of that data in SQL, file paths, and outbound requests. Check that secrets, tokens, and personal data are not exposed in logs, error messages, API responses, or analytics events unless the requirement needs them. Cite the input or output path involved.",
          "hint": "外部からの入力や個人情報・秘密情報を扱うとき"
        },
        {
          "id": "release-rollback",
          "label": "リリース順序・新旧バージョンの共存・切り戻し（API・データ・イベント）",
          "text": "For changes to the database schema, API contracts, event or message formats, stored data, or configuration, check the rollout order and compatibility while old and new application versions, GraphQL schemas, and clients coexist. Check whether the previous version can read or update data written by the new version after rollback. Flag a specific incompatible combination or a missing recovery step when it affects release safety.",
          "hint": "DB・API・クライアントとの互換性に関わる変更のとき"
        },
        {
          "id": "config-changes",
          "label": "設定・環境変数・デフォルト値",
          "hint": "設定値・環境変数・フィーチャーフラグを追加・変更したとき",
          "text": "For new or changed configuration, environment variables, or feature flags, check the default value and what happens when the value is missing or invalid, whether every environment that needs the value is updated, and whether old and new application versions can run with the same configuration during rollout. Flag secrets placed in code or in plain configuration."
        },
        {
          "id": "time-handling",
          "label": "時刻・タイムゾーン・期限の扱い",
          "hint": "日付・期限・集計期間などを扱う処理を変えたとき",
          "text": "For changed logic that uses dates or times, check which time zone each value is in, how day, month, and daylight-saving boundaries are handled, whether stored and compared values have the same precision, and whether boundaries such as expiry times are inclusive or exclusive as intended."
        },
        {
          "id": "cache",
          "label": "キャッシュのキー・無効化・鮮度",
          "hint": "キャッシュを追加・変更したとき",
          "text": "For changed caching, check that the cache key includes everything the cached value depends on, such as tenant, user, permissions, and locale; that writes invalidate or update the affected entries; how stale data can become and whether that is acceptable; and what happens when many requests miss the same entry at once."
        },
        {
          "id": "observability",
          "label": "ログレベル・業務対応・出力量とコスト",
          "text": "Check changed logging against the project's severity conventions and alert routing; if they are not available, state the conventions you assumed. Distinguish expected business outcomes or recovered retries from failures that require support or on-call action. Check whether the logs and metrics provide enough context to diagnose those failures. Look for duplicate logging across layers and high-volume logs in loops, retries, or common paths. When material, estimate added log events and ingestion volume with stated assumptions, and suggest ways to reduce noise while preserving required audit and incident evidence.",
          "hint": "ログやメトリクスを追加・変更するとき"
        },
        {
          "id": "comments",
          "label": "コメントの妥当性・仕様変更や機能削除への追従",
          "text": "Review comments affected by this change, including nearby comments left behind by a removal. Flag stale or misleading comments about removed behavior, changed business rules, or duplicated values that can drift from the authoritative implementation or specification. Keep comments that explain intent, constraints, or non-obvious contracts. Report only issues likely to mislead readers or cause maintenance errors.",
          "hint": "仕様変更や削除の近くにコメントがあるとき",
          "requiresDiff": true
        },
        {
          "id": "db-migration",
          "label": "DB共通：データ移行・互換性・復旧",
          "hint": "スキーマ変更や既存データの移行をするとき",
          "text": "For changed schemas or data migrations, check constraints, rollout order, compatibility with old and new versions, lock and capacity impact, interrupted or repeated migrations, and a realistic recovery or forward-fix plan. Verify assumptions against the actual database engine."
        },
        {
          "id": "db-atomicity",
          "label": "DB共通：書き込みの原子性・対象範囲",
          "hint": "DBへの書き込みを変えるとき",
          "text": "Identify the rows and invariants affected by each write. Check that required writes succeed or fail together, partial failures are recoverable, and concurrent requests cannot violate constraints. Verify the actual transaction and isolation guarantees."
        },
        {
          "id": "db-read-cost",
          "label": "DB共通：取得範囲・アクセスパターン",
          "hint": "検索や一覧の取得を変えるとき",
          "text": "Check that changed reads have appropriate filtering, bounded results, deterministic ordering where needed, and a viable access path at expected volume. Identify repeated queries or excessive data loading and verify engine-specific assumptions."
        },
        {
          "id": "resource-lifecycle",
          "label": "リソースの上限・所有者・解放",
          "hint": "接続・ファイル・タスク・メモリなどを扱うとき",
          "text": "Identify who owns each acquired resource, its lifetime and limit, and how it is released on success, error, cancellation and shutdown. Check that repeated failures or unbounded work cannot exhaust shared capacity."
        },
        {
          "id": "state-transitions",
          "label": "不変条件・状態遷移・復旧条件",
          "hint": "状態変更やワークフローを設計・変更するとき",
          "text": "Identify the invariants that must hold, allowed and forbidden transitions, terminal and unknown states, and recovery conditions. Trace representative failure and concurrent sequences and check which guard or constraint enforces each invariant."
        },
        {
          "id": "responsibility-boundary",
          "label": "判断・実行・観測・復旧の責任境界",
          "hint": "複数のコンポーネントが業務を担うとき",
          "text": "Identify which component owns decisions, execution, observed outcomes and recovery. Check that acknowledgements are not treated as completion, that responsibility is not missing or duplicated, and that the evidence supports the claimed guarantees."
        }
      ]
    },
    {
      "label": "テスト設計",
      "heading": "Test design",
      "checks": [
        {
          "id": "tests-with-change",
          "label": "振る舞いの変更とテストが同じPRに入っているか",
          "hint": "振る舞いを追加・変更するPR全般",
          "requiresDiff": true,
          "text": "Check that each behavior this PR adds or changes is covered by tests in the same PR. If tests are deferred to another PR, check that this PR states why and by when they will be added, and report a deferral without a reason. A large feature delivered in steps behind a feature flag may test each step separately, but each step should include tests for what it delivers."
        },
        {
          "id": "testability",
          "label": "業務ルールをテストしやすい設計・実装か",
          "text": "Check whether the changed behavior can be exercised through a stable entry point with controlled inputs and observable outputs or state changes. Where a database, network, or global dependency makes an important case difficult to test, suggest the smallest useful boundary. Preserve integration coverage where the dependency's actual behavior matters.",
          "hint": "業務ルールを足したのにテストが書きにくそうなとき"
        },
        {
          "id": "test-time",
          "label": "実時刻・待ち時間に依存しないテストか",
          "text": "Look for tests whose outcome depends on the real clock, the machine's time zone, fixed sleeps, or goroutine scheduling. For time-based rules, check that the clock or timestamp and relevant boundaries can be controlled. For asynchronous tests, check that assertions wait for an explicit signal rather than guessing how long the work takes.",
          "hint": "時刻・期限・非同期処理を扱うテストがあるとき",
          "requiresDiff": true
        },
        {
          "id": "test-purpose",
          "label": "テストの目的・期待する挙動が明確か",
          "text": "Check that each changed test makes its scenario and expected behavior clear through its name, setup, and assertions. Tie it to an acceptance criterion, an observable contract, or a specific regression. Flag assertions that would still pass if the intended behavior broke, or that would fail on an unrelated implementation change.",
          "hint": "テストを追加・変更したとき",
          "requiresDiff": true
        },
        {
          "id": "test-effectiveness",
          "label": "テストが不具合を検出できるか",
          "hint": "重要な不変条件や回帰をテストするとき",
          "text": "Check that tests exercise the real behavior under review, assert observable outcomes, and would fail if the relevant guard or invariant were broken. Where practical and safe, use a negative control or a targeted mutation in an isolated test environment; do not claim it was run unless verified."
        }
      ]
    }
  ]
});
