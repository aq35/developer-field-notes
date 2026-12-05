// Keep the review wording here so the same configuration works in file:// and on GitHub Pages.
window.prReviewConfig = {
  "version": "dev",
  "prompt": {
    "withPrUrl": "Please review this backend pull request: {url}",
    "withoutPrUrl": "Please review this backend change.",
    "designUrlLabel": "Design document or ADR",
    "contextHeading": "Context from the author (reason for the change, behavior to preserve, and what is out of scope)",
    "instructions": [
      "Use the checks above to focus the review, and apply each one only where it is relevant to this change. Also report any other high-severity issue you find. Skip style-only issues and improvements unrelated to this change.",
      "Before reporting a finding, trace the affected code path (or, for a design review, the affected design decisions) and check whether existing validation, authorization, database constraints, or error handling already prevents the issue. Drop findings that turn out to be prevented or duplicated. Report a concern you could not confirm only if its impact would be high, and mark its basis as unverified.",
      "Report up to {maxFindings} material findings, most important first, and report every high-severity finding even if that exceeds the limit. For each finding, give: severity; location (file and line, or the design section); the condition under which the issue occurs; its impact; whether it must be addressed before merging (before implementation, for a design review) or can be a follow-up; and the basis, stated as verified (from code, tests, or documentation you read), inferred, or unverified. Use high for issues that can corrupt data, expose data or access, cause an outage, or break existing clients; medium for incorrect behavior in limited cases or a significant maintenance cost; and low for everything else.",
      "If no material issues are found, say so. State what you could not verify. Don't claim that you ran a test or reproduced a failure unless you did. If a missing requirement, constraint, or design decision blocks a conclusion, ask one focused question rather than guessing. Review only; don't edit files."
    ],
    "previousFindingsHeading": "Previous review findings",
    "defaultLanguage": "ja",
    "languages": {
      "ja": {
        "label": "日本語",
        "instruction": "Write the review in Japanese. Keep code identifiers, file names, and error messages in their original form."
      },
      "en": {
        "label": "英語",
        "instruction": "Write the review in English."
      }
    }
  },
  "review": {
    "defaultGoal": "feature",
    "defaultStage": "implementation",
    "goals": {
      "feature": {
        "label": "機能追加・変更",
        "instruction": "Use the stated user or business goal and acceptance criteria. Look for gaps between the requested behavior and the proposed or implemented behavior, including relevant failure cases and effects on existing clients.",
        "recommended": [
          "why",
          "alignment",
          "scope",
          "regression",
          "tests-with-change"
        ]
      },
      "bugfix": {
        "label": "バグ修正",
        "instruction": "Identify the reported failure and its root cause from the PR and the stated context. Check whether the change fixes the cause rather than only the symptom, and whether other code paths share the same cause. Check that a test reproduces the reported failure; when commits or CI results are available, confirm that the test fails without the fix, and otherwise state that this was not verified.",
        "recommended": [
          "why",
          "alignment",
          "scope",
          "regression",
          "tests-with-change"
        ]
      },
      "refactor": {
        "label": "リファクタリング",
        "instruction": "Check whether the change addresses the stated maintenance problem while preserving observable behavior. Look for unintended changes to API responses, errors, persisted data, and side effects. Look for evidence that behavior is unchanged, such as tests that pass both before and after the change, and call out intentional behavior changes that should be reviewed separately.",
        "recommended": [
          "why",
          "scope",
          "removals",
          "regression",
          "test-purpose"
        ]
      },
      "architecture": {
        "label": "アーキテクチャ変更",
        "instruction": "Identify the problem or constraint motivating the architecture change and check why the proposed approach addresses it. Use the design document or ADR and the stated constraints. Look for consequential gaps in affected component responsibilities, data ownership, quality requirements, migration, or ongoing operating cost.",
        "recommended": [
          "why",
          "alignment",
          "scope",
          "complexity",
          "release-rollback"
        ]
      }
    },
    "stages": {
      "design": {
        "label": "設計レビュー（実装前）",
        "hint": "設計書・ADR、変更理由や制約をもとに判断します。",
        "instruction": "Review the proposal using the available design document, requirements, and context. There is no code diff or test result yet, so don't assume one. Focus on decisions and directly affected contracts, and cite the relevant design section or stated requirement. Check that the design states how each acceptance criterion will be verified and at which level (unit, integration, or end-to-end), including the failure and boundary cases that matter.",
        "hasDiff": false
      },
      "implementation": {
        "label": "実装レビュー（PR差分）",
        "hint": "PRの差分と直接影響する箇所を確認します。",
        "instruction": "Review the PR diff and directly affected code paths against the stated requirements or agreed design. Cite file and line when available, and identify the tests that cover the behavior or the specific test case that is missing. Revisit design decisions only where the change conflicts with a constraint or exposes a concrete risk.",
        "hasDiff": true
      },
      "rereview": {
        "label": "再レビュー（修正後）",
        "hint": "前回の指摘が解消されたかと、修正で増えた問題を確認します。",
        "hasDiff": true,
        "instruction": "This is a follow-up review. For each finding under \"Previous review findings\", check the latest changes and report it as resolved, partly resolved, or unresolved, with evidence; these status reports don't count toward the finding limit. If the previous findings are neither listed nor in this conversation, ask for them before reviewing. Then review the changes made since the previous review for new material issues, including problems introduced by the fixes. If you cannot tell which changes are new, say so and review the whole diff. Don't repeat findings that are already resolved."
      }
    },
    "maxRecommendedChecks": 8,
    "changeTypes": [
      {
        "id": "schema",
        "label": "DBスキーマの変更（マイグレーション）",
        "checks": [
          "mysql-migration",
          "mysql-migration-unit",
          "release-rollback"
        ],
        "designChecks": [
          "schema-access-design",
          "mysql-migration",
          "release-rollback"
        ]
      },
      {
        "id": "data",
        "label": "既存データの更新・移行",
        "checks": [
          "mysql-backfill",
          "retries"
        ]
      },
      {
        "id": "writes",
        "label": "DBへの書き込み・更新処理",
        "checks": [
          "gorm-writes",
          "gorm-tx",
          "concurrent-invariants"
        ],
        "designChecks": [
          "gorm-tx",
          "concurrent-invariants",
          "retries"
        ]
      },
      {
        "id": "reads",
        "label": "一覧・検索などの読み取り",
        "checks": [
          "mysql-query",
          "gorm-loading",
          "graphql-list"
        ]
      },
      {
        "id": "scale",
        "label": "件数・利用者数に比例する処理",
        "checks": [
          "scale-growth",
          "mysql-query-count"
        ]
      },
      {
        "id": "access",
        "label": "権限・テナント・個人情報・外部からの入力",
        "checks": [
          "authz",
          "input-sensitive-data"
        ]
      },
      {
        "id": "external",
        "label": "外部API・メッセージ送信・非同期処理",
        "checks": [
          "retries",
          "failure-modes",
          "go-context"
        ]
      },
      {
        "id": "resources",
        "label": "goroutine・DB接続・ファイルなどのリソース",
        "checks": [
          "go-concurrency",
          "go-resources"
        ]
      },
      {
        "id": "graphql",
        "label": "GraphQLのスキーマ・resolver",
        "checks": [
          "graphql-schema",
          "graphql-resolver",
          "release-rollback"
        ]
      },
      {
        "id": "config",
        "label": "設定・環境変数・フィーチャーフラグ",
        "checks": [
          "config-changes",
          "release-rollback"
        ]
      },
      {
        "id": "cache",
        "label": "キャッシュ",
        "checks": [
          "cache"
        ]
      },
      {
        "id": "time",
        "label": "日付・時刻・期限",
        "checks": [
          "time-handling",
          "test-time"
        ]
      },
      {
        "id": "tests",
        "label": "テストの追加・変更",
        "checks": [
          "test-purpose",
          "test-time",
          "testability"
        ]
      },
      {
        "id": "logging",
        "label": "ログ・監視",
        "checks": [
          "observability"
        ]
      },
      {
        "id": "removal",
        "label": "機能・コードの削除",
        "checks": [
          "removals",
          "comments"
        ]
      }
    ],
    "defaultDepth": "standard",
    "depths": {
      "quick": {
        "label": "簡易（小さな修正）",
        "hint": "差分を中心に、明らかな不具合・仕様違反・テスト漏れを確認します。",
        "maxFindings": 3,
        "instruction": "Keep this review quick: limit it to the change itself and look for clear defects, requirement violations, and missing tests or verification. Look beyond the change only when a finding depends on it."
      },
      "standard": {
        "label": "標準（通常の機能追加・バグ修正）",
        "hint": "差分と関係する処理をたどり、仕様・設計・実装・テストを確認します。",
        "maxFindings": 5,
        "instruction": "Review at normal depth: follow the change into the code, design sections, and tests it directly affects, and go further only when a finding depends on it."
      },
      "deep": {
        "label": "詳細（重要な設計変更・DB変更・性能改善）",
        "hint": "設計の前提、公式の仕様、障害時の挙動、長期の運用まで確認します。",
        "maxFindings": 8,
        "instruction": "Review in depth: question the design's assumptions, check behavior against official documentation for the libraries and services involved, and consider behavior under failure, at expected scale, and over long-term operation. Cite the documentation you rely on."
      }
    }
  },
  "design": {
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
  "implementation": [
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
        }
      ]
    },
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
    },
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
    },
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
    },
    {
      "label": "GraphQL",
      "checks": [
        {
          "id": "graphql-schema",
          "label": "スキーマ互換性・null・必須引数",
          "text": "Check that schema changes keep existing client operations valid. Look for removed or renamed fields, output fields changed from non-null to nullable, input fields or arguments that become required, and new enum values that clients may not handle. Suggest deprecating a field before removing it when clients may still use it.",
          "hint": "GraphQLのフィールド・引数・型を変えたとき"
        },
        {
          "id": "graphql-submodule",
          "label": "サブモジュール管理のスキーマ差分・参照コミット",
          "text": "If the PR uses a GraphQL schema submodule, compare the schema at the commits pinned by the base and proposed versions of the parent repository. Check that the proposed pin and schema changes match the PR's purpose, existing client operations remain valid, and the resolvers and any generated code agree with the pinned schema. Confirm CI can fetch the proposed commit when there is evidence. If either revision or its schema diff is unavailable, state that the submodule schema could not be verified.",
          "hint": "スキーマのサブモジュールの参照コミットを更新したとき",
          "requiresDiff": true
        },
        {
          "id": "graphql-resolver",
          "label": "resolverの認可・エラー・副作用",
          "text": "Check that authorization is enforced on each affected GraphQL field and operation, including nested fields that load related objects without passing through the parent's checks. Check that resolver errors and mutation side effects still match the expected behavior.",
          "hint": "resolverや認可の処理を変えたとき"
        },
        {
          "id": "graphql-bff",
          "label": "画面固有の要求とGraphQL・BFFの責務の境界",
          "text": "Identify whether the changed GraphQL API is a shared domain contract or an intentional backend for a specific frontend. For a shared API, flag screen-specific fields or resolver orchestration when they couple the contract to one client's presentation or duplicate domain rules. For an intentional BFF, check that client-specific adaptation has a clear owner and that shared business rules continue to be enforced in the owning use case or service.",
          "hint": "画面のためにフィールドやresolverを足したとき"
        },
        {
          "id": "graphql-list",
          "label": "ページング・バッチ取得",
          "text": "For changed list fields, check that page size has an upper bound, that ordering is deterministic with a unique tiebreaker so pages do not skip or repeat items, and that fields resolved per item are batched, for example with a DataLoader.",
          "hint": "一覧のフィールドを追加・変更したとき"
        }
      ]
    }
  ]
};
