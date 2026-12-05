// Keep the review wording here so the same configuration works in file:// and on GitHub Pages.
window.prReviewConfig = {
  "version": "dev",
  "prompt": {
    "withPrUrl": "Please review this pull request: {url}",
    "withoutPrUrl": "Please review this change.",
    "designUrlLabel": "Design document or ADR",
    "contextHeading": "Context from the author (reason for the change, behavior to preserve, and what is out of scope)",
    "instructions": [
      "Use the checks above to focus the review, and apply each one only where it is relevant to this change. Always report material safety and other high-severity issues discovered, regardless of review depth or selected checks. Skip style-only issues and improvements unrelated to this change.",
      "Before reporting a finding, trace the affected code path (or, for a design review, the affected design decisions) and check whether existing validation, authorization, database constraints, or error handling already prevents the issue. Drop findings that turn out to be prevented or duplicated. Report a concern you could not confirm only if its impact would be high, and mark its basis as unverified.",
      "Report up to {maxFindings} material findings, most important first, and report every high-severity finding even if that exceeds the limit. For each finding, give: severity; location (file and line, or the design section); the condition under which the issue occurs; its impact; whether it must be addressed before merging (before implementation, for a design review) or can be a follow-up; and the basis, stated as verified (from code, tests, or documentation you read), inferred, or unverified. Use high for credible risks of physical harm, unsafe or unintended device actions, loss of safety controls, material financial loss, irreversible harmful side effects, data corruption, unauthorized access, outages, or breaking existing clients; medium for incorrect behavior in limited cases or a significant maintenance cost; and low for everything else.",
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
    },
    "conventionsHeading": "Project conventions and documents (read the relevant sections first; respect approved decisions, but report concrete contradictions, safety risks, and unmet requirements rather than treating them as exceptions to review)"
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
      },
      "research": {
        "label": "技術調査・実験・シミュレーション",
        "packs": [
          "research"
        ],
        "instruction": "This is a review of a technical investigation, experiment, or simulation and the conclusions drawn from it. Check whether the evidence supports each conclusion, whether a reader could act on the result, and what remains unverified. If experiment code is included, look for errors that would change the measured results.",
        "recommended": [
          "research-question",
          "research-candidates",
          "research-sources",
          "research-conditions",
          "research-conclusion-scope"
        ],
        "stageInstructions": {
          "design": "Review the investigation plan or report using the available documents and context. There may be no code diff, so don't assume one. Cite the relevant section of the document for each finding.",
          "implementation": "Review the investigation documents together with any experiment code, configuration, or data in the PR. Cite the document section, or the file and line, for each finding."
        }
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
          "db-migration",
          "release-rollback"
        ],
        "designChecks": [
          "schema-access-design",
          "db-migration",
          "release-rollback"
        ],
        "technologyChecks": [
          "mysql-migration",
          "mysql-migration-unit"
        ]
      },
      {
        "id": "data",
        "label": "既存データの更新・移行",
        "checks": [
          "db-migration",
          "retries"
        ],
        "technologyChecks": [
          "mysql-backfill"
        ]
      },
      {
        "id": "writes",
        "label": "DBへの書き込み・更新処理",
        "checks": [
          "db-atomicity",
          "concurrent-invariants",
          "retries"
        ],
        "technologyChecks": [
          "gorm-writes",
          "gorm-tx"
        ]
      },
      {
        "id": "reads",
        "label": "一覧・検索などの読み取り",
        "checks": [
          "db-read-cost",
          "authz"
        ],
        "technologyChecks": [
          "mysql-query",
          "gorm-loading",
          "graphql-list"
        ]
      },
      {
        "id": "scale",
        "label": "件数・利用者数に比例する処理",
        "checks": [
          "scale-growth"
        ],
        "technologyChecks": [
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
          "failure-modes"
        ],
        "technologyChecks": [
          "go-context"
        ]
      },
      {
        "id": "resources",
        "label": "goroutine・DB接続・ファイルなどのリソース",
        "checks": [
          "resource-lifecycle"
        ],
        "technologyChecks": [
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
        ],
        "pack": "graphql"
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
      },
      {
        "id": "side-effects",
        "pack": "distributed",
        "label": "外部への副作用（決済・メール・機器の操作）",
        "checks": [
          "dist-unknown-outcome",
          "retries",
          "dist-durability"
        ]
      },
      {
        "id": "sync",
        "pack": "distributed",
        "label": "サービス間のイベント・状態の同期",
        "checks": [
          "dist-source-of-truth",
          "dist-ordering",
          "dist-isolation"
        ]
      },
      {
        "id": "clocks",
        "pack": "distributed",
        "label": "複数のサーバー・機器の時刻",
        "checks": [
          "dist-clock",
          "time-handling"
        ]
      },
      {
        "id": "simulation",
        "pack": "research",
        "label": "シミュレーション・検証環境の結果",
        "checks": [
          "research-simulation",
          "research-reproducibility"
        ]
      },
      {
        "id": "benchmark",
        "pack": "research",
        "label": "ベンチマーク・性能測定",
        "checks": [
          "research-conditions",
          "research-reproducibility",
          "scale-growth"
        ]
      },
      {
        "id": "state-machine",
        "label": "状態遷移・業務上の不変条件",
        "checks": [
          "state-transitions",
          "concurrent-invariants"
        ]
      },
      {
        "id": "responsibilities",
        "label": "コンポーネント間の責任境界",
        "checks": [
          "responsibility-boundary"
        ]
      },
      {
        "id": "verification",
        "label": "重要な検証・テストの検出能力",
        "checks": [
          "test-effectiveness",
          "test-purpose"
        ]
      },
      {
        "id": "aws-architecture",
        "pack": "aws",
        "label": "AWS：サービス選定・構成変更",
        "checks": [
          "aws-choice",
          "aws-availability",
          "aws-cost"
        ]
      },
      {
        "id": "aws-identity",
        "pack": "aws",
        "label": "AWS：IAM・資格情報・CI権限",
        "checks": [
          "aws-iam",
          "aws-secrets"
        ]
      },
      {
        "id": "aws-network",
        "pack": "aws",
        "label": "AWS：VPC・入口・CloudFront",
        "checks": [
          "aws-network",
          "aws-edge"
        ]
      },
      {
        "id": "aws-scale",
        "pack": "aws",
        "label": "AWS：ECS・スケール・DB接続",
        "checks": [
          "aws-capacity",
          "aws-db-connections",
          "aws-availability"
        ]
      },
      {
        "id": "aws-recovery",
        "pack": "aws",
        "label": "AWS：DB・バックアップ・復元",
        "checks": [
          "aws-recovery",
          "aws-db-connections"
        ]
      },
      {
        "id": "aws-delivery",
        "pack": "aws",
        "label": "AWS：CI/CD・ECSデプロイ",
        "checks": [
          "aws-delivery",
          "aws-iam"
        ]
      },
      {
        "id": "aws-operations",
        "pack": "aws",
        "label": "AWS：監視・コスト・運用",
        "checks": [
          "aws-observability",
          "aws-cost"
        ]
      },
      {
        "id": "aws-cdk",
        "pack": "aws",
        "label": "AWS：CDK・CloudFormation変更",
        "checks": [
          "aws-cdk-change",
          "aws-cdk-evidence"
        ]
      },
      {
        "id": "aws-net-addressing",
        "pack": "aws-networking",
        "label": "AWS Networking：VPC・CIDR・サブネット",
        "checks": [
          "aws-net-cidr",
          "aws-net-subnets",
          "aws-net-routes"
        ]
      },
      {
        "id": "aws-net-routes",
        "pack": "aws-networking",
        "label": "AWS Networking：ルートテーブル・IGW・NAT",
        "checks": [
          "aws-net-routes",
          "aws-net-subnets",
          "aws-net-nat"
        ]
      },
      {
        "id": "aws-net-controls",
        "pack": "aws-networking",
        "label": "AWS Networking：SG・NACL・通信制御",
        "checks": [
          "aws-net-sg",
          "aws-net-nacl",
          "aws-net-routes"
        ]
      },
      {
        "id": "aws-net-endpoints",
        "pack": "aws-networking",
        "label": "AWS Networking：VPC Endpoint・外部通信",
        "checks": [
          "aws-net-endpoints",
          "aws-net-nat",
          "aws-net-dns"
        ]
      },
      {
        "id": "aws-net-lb",
        "pack": "aws-networking",
        "label": "AWS Networking：ALB・NLB・ターゲット",
        "checks": [
          "aws-net-lb",
          "aws-net-sg",
          "aws-net-dns"
        ]
      },
      {
        "id": "aws-net-dns",
        "pack": "aws-networking",
        "label": "AWS Networking：Route 53・名前解決",
        "checks": [
          "aws-net-dns",
          "aws-net-routes"
        ]
      },
      {
        "id": "aws-net-ipv6",
        "pack": "aws-networking",
        "label": "AWS Networking：IPv6・デュアルスタック",
        "checks": [
          "aws-net-ipv6",
          "aws-net-routes",
          "aws-net-sg"
        ]
      },
      {
        "id": "aws-net-interconnect",
        "pack": "aws-networking",
        "label": "AWS Networking：VPC間・オンプレ接続",
        "checks": [
          "aws-net-interconnect",
          "aws-net-routes",
          "aws-net-dns"
        ]
      },
      {
        "id": "aws-net-diagnosis",
        "pack": "aws-networking",
        "label": "AWS Networking：疎通確認・障害調査",
        "checks": [
          "aws-net-diagnosis",
          "aws-net-routes",
          "aws-net-sg"
        ]
      },
      {
        "id": "aws-sec-iam",
        "pack": "aws-security",
        "label": "AWS Security：IAMポリシー・実効権限",
        "checks": [
          "aws-sec-evaluation",
          "aws-sec-least-privilege"
        ]
      },
      {
        "id": "aws-sec-trust",
        "pack": "aws-security",
        "label": "AWS Security：STS・OIDC・信頼ポリシー",
        "checks": [
          "aws-sec-trust",
          "aws-sec-evaluation",
          "aws-sec-least-privilege"
        ]
      },
      {
        "id": "aws-sec-login",
        "pack": "aws-security",
        "label": "AWS Security：Cognito・OAuth・ログイン",
        "checks": [
          "aws-sec-cognito-login",
          "aws-sec-jwt",
          "aws-sec-authz"
        ]
      },
      {
        "id": "aws-sec-authorization",
        "pack": "aws-security",
        "label": "AWS Security：JWT・認可・テナント境界",
        "checks": [
          "aws-sec-jwt",
          "aws-sec-authz",
          "aws-sec-service-boundary"
        ]
      },
      {
        "id": "aws-sec-internal",
        "pack": "aws-security",
        "label": "AWS Security：サービス間認証・エッジ境界",
        "checks": [
          "aws-sec-service-boundary",
          "aws-sec-trust",
          "aws-sec-authz"
        ]
      },
      {
        "id": "aws-sec-encryption",
        "pack": "aws-security",
        "label": "AWS Security：KMS・暗号化・データ保護",
        "checks": [
          "aws-sec-kms",
          "aws-sec-data"
        ]
      },
      {
        "id": "aws-sec-secrets",
        "pack": "aws-security",
        "label": "AWS Security：Secrets Manager・ローテーション",
        "checks": [
          "aws-sec-secrets",
          "aws-sec-kms",
          "aws-sec-least-privilege"
        ]
      },
      {
        "id": "aws-sec-public",
        "pack": "aws-security",
        "label": "AWS Security：WAF・公開API・防御",
        "checks": [
          "aws-sec-edge",
          "aws-sec-service-boundary",
          "aws-sec-authz"
        ]
      },
      {
        "id": "aws-sec-audit",
        "pack": "aws-security",
        "label": "AWS Security：監査・検知・インシデント対応",
        "checks": [
          "aws-sec-audit",
          "aws-sec-evaluation"
        ]
      },
      {
        "id": "aws-db-selection",
        "pack": "aws-database",
        "label": "AWS Database：DB選定・アクセスパターン",
        "checks": [
          "aws-db-selection",
          "aws-db-dynamo-keys"
        ]
      },
      {
        "id": "aws-db-aurora",
        "pack": "aws-database",
        "label": "AWS Database：RDS・Aurora構成・容量",
        "checks": [
          "aws-db-aurora-topology",
          "aws-db-capacity",
          "aws-db-failover"
        ]
      },
      {
        "id": "aws-db-connections",
        "pack": "aws-database",
        "label": "AWS Database：接続プール・RDS Proxy",
        "checks": [
          "aws-db-pool",
          "aws-db-proxy",
          "aws-db-capacity"
        ]
      },
      {
        "id": "aws-db-failover",
        "pack": "aws-database",
        "label": "AWS Database：フェイルオーバー・DB復旧",
        "checks": [
          "aws-db-failover",
          "aws-db-aurora-topology",
          "aws-db-migration"
        ]
      },
      {
        "id": "aws-db-dynamo-design",
        "pack": "aws-database",
        "label": "AWS Database：DynamoDBキー・GSI・検索",
        "checks": [
          "aws-db-dynamo-keys",
          "aws-db-dynamo-capacity",
          "aws-db-dynamo-consistency"
        ]
      },
      {
        "id": "aws-db-dynamo-write",
        "pack": "aws-database",
        "label": "AWS Database：DynamoDB更新・整合性",
        "checks": [
          "aws-db-dynamo-consistency",
          "aws-db-dynamo-keys"
        ]
      },
      {
        "id": "aws-db-dynamo-scale",
        "pack": "aws-database",
        "label": "AWS Database：DynamoDB容量・スロットリング",
        "checks": [
          "aws-db-dynamo-capacity",
          "aws-db-dynamo-keys"
        ]
      },
      {
        "id": "aws-db-migration",
        "pack": "aws-database",
        "label": "AWS Database：DB移行・バックアップ",
        "checks": [
          "aws-db-migration",
          "aws-db-failover"
        ]
      },
      {
        "id": "aws-compute-selection",
        "pack": "aws-compute",
        "label": "AWS Compute：実行基盤の選定",
        "checks": [
          "aws-compute-selection",
          "aws-compute-cost"
        ]
      },
      {
        "id": "aws-compute-task",
        "pack": "aws-compute",
        "label": "AWS Compute：ECSタスク定義・起動",
        "checks": [
          "aws-compute-task",
          "aws-compute-shutdown"
        ]
      },
      {
        "id": "aws-compute-scaling",
        "pack": "aws-compute",
        "label": "AWS Compute：ECSオートスケーリング",
        "checks": [
          "aws-compute-service-scale",
          "aws-compute-deployment",
          "aws-compute-task"
        ]
      },
      {
        "id": "aws-compute-deployment",
        "pack": "aws-compute",
        "label": "AWS Compute：ECSデプロイ・入替",
        "checks": [
          "aws-compute-deployment",
          "aws-compute-shutdown",
          "aws-compute-task"
        ]
      },
      {
        "id": "aws-compute-shutdown",
        "pack": "aws-compute",
        "label": "AWS Compute：ECS停止・Worker・再処理",
        "checks": [
          "aws-compute-shutdown",
          "aws-compute-deployment"
        ]
      },
      {
        "id": "aws-compute-lambda-runtime",
        "pack": "aws-compute",
        "label": "AWS Compute：Lambda実行環境",
        "checks": [
          "aws-compute-lambda-runtime",
          "aws-compute-lambda-concurrency"
        ]
      },
      {
        "id": "aws-compute-lambda-scale",
        "pack": "aws-compute",
        "label": "AWS Compute：Lambda同時実行・下流負荷",
        "checks": [
          "aws-compute-lambda-concurrency",
          "aws-compute-lambda-runtime",
          "aws-compute-lambda-events"
        ]
      },
      {
        "id": "aws-compute-lambda-events",
        "pack": "aws-compute",
        "label": "AWS Compute：Lambdaイベント・再試行",
        "checks": [
          "aws-compute-lambda-events",
          "aws-compute-lambda-concurrency"
        ]
      },
      {
        "id": "aws-compute-ec2",
        "pack": "aws-compute",
        "label": "AWS Compute：EC2・ASG・インスタンス更新",
        "checks": [
          "aws-compute-ec2",
          "aws-compute-selection"
        ]
      },
      {
        "id": "aws-compute-cost",
        "pack": "aws-compute",
        "label": "AWS Compute：Computeコスト・性能",
        "checks": [
          "aws-compute-cost",
          "aws-compute-selection"
        ]
      },
      {
        "id": "aws-msg-selection",
        "pack": "aws-messaging",
        "label": "AWS Messaging：サービス選定・イベント設計",
        "checks": [
          "aws-msg-selection",
          "aws-msg-outbox"
        ]
      },
      {
        "id": "aws-msg-sqs",
        "pack": "aws-messaging",
        "label": "AWS Messaging：SQS・Worker・削除",
        "checks": [
          "aws-msg-sqs-lifecycle",
          "aws-msg-ordering",
          "aws-msg-backlog"
        ]
      },
      {
        "id": "aws-msg-ordering",
        "pack": "aws-messaging",
        "label": "AWS Messaging：FIFO・順序・冪等性",
        "checks": [
          "aws-msg-ordering",
          "aws-msg-sqs-lifecycle",
          "aws-msg-outbox"
        ]
      },
      {
        "id": "aws-msg-backlog",
        "pack": "aws-messaging",
        "label": "AWS Messaging：滞留・スケール・再処理",
        "checks": [
          "aws-msg-backlog",
          "aws-msg-dlq",
          "aws-msg-sqs-lifecycle"
        ]
      },
      {
        "id": "aws-msg-dlq",
        "pack": "aws-messaging",
        "label": "AWS Messaging：DLQ・再試行",
        "checks": [
          "aws-msg-dlq",
          "aws-msg-sqs-lifecycle"
        ]
      },
      {
        "id": "aws-msg-sns",
        "pack": "aws-messaging",
        "label": "AWS Messaging：SNS・購読・フィルター",
        "checks": [
          "aws-msg-sns",
          "aws-msg-dlq"
        ]
      },
      {
        "id": "aws-msg-eventbridge",
        "pack": "aws-messaging",
        "label": "AWS Messaging：EventBridge・Scheduler",
        "checks": [
          "aws-msg-eventbridge",
          "aws-msg-dlq"
        ]
      },
      {
        "id": "aws-msg-outbox",
        "pack": "aws-messaging",
        "label": "AWS Messaging：DB更新とイベント発行",
        "checks": [
          "aws-msg-outbox",
          "aws-msg-ordering"
        ]
      },
      {
        "id": "aws-obs-signals",
        "pack": "aws-observability",
        "label": "AWS Observability：SLI/SLO・業務監視",
        "checks": [
          "aws-obs-signals",
          "aws-obs-metrics",
          "aws-obs-alarms"
        ]
      },
      {
        "id": "aws-obs-metrics",
        "pack": "aws-observability",
        "label": "AWS Observability：メトリクス・Dashboard",
        "checks": [
          "aws-obs-metrics",
          "aws-obs-signals"
        ]
      },
      {
        "id": "aws-obs-alarms",
        "pack": "aws-observability",
        "label": "AWS Observability：Alarm・通知・欠損",
        "checks": [
          "aws-obs-alarms",
          "aws-obs-response"
        ]
      },
      {
        "id": "aws-obs-logs",
        "pack": "aws-observability",
        "label": "AWS Observability：ログ・保持・相関",
        "checks": [
          "aws-obs-logs",
          "aws-obs-traces"
        ]
      },
      {
        "id": "aws-obs-traces",
        "pack": "aws-observability",
        "label": "AWS Observability：分散トレース・相関",
        "checks": [
          "aws-obs-traces",
          "aws-obs-logs",
          "aws-obs-metrics"
        ]
      },
      {
        "id": "aws-obs-diagnosis",
        "pack": "aws-observability",
        "label": "AWS Observability：性能・障害の原因調査",
        "checks": [
          "aws-obs-causality",
          "aws-obs-metrics",
          "aws-obs-traces"
        ]
      },
      {
        "id": "aws-obs-response",
        "pack": "aws-observability",
        "label": "AWS Observability：Runbook・復旧",
        "checks": [
          "aws-obs-response",
          "aws-obs-alarms",
          "aws-obs-signals"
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
    },
    "layers": {
      "principles": "共通の原則",
      "architecture": "アーキテクチャ",
      "technology": "技術",
      "domain": "業務ドメイン"
    },
    "domains": {
      "infrastructure": {
        "label": "Infrastructure",
        "description": "クラウド・ネットワーク・実行環境・CI/CD・運用"
      },
      "backend": {
        "label": "Backend",
        "description": "API・業務処理・言語・永続化・サービス間通信"
      },
      "database": {
        "label": "Database",
        "description": "データ設計・SQL・接続・整合性・復旧"
      },
      "frontend": {
        "label": "Frontend",
        "description": "クライアント・API契約（React等の専用パックは今後追加）"
      },
      "distributed": {
        "label": "Distributed Systems",
        "description": "非同期・整合性・障害・サービス間連携"
      },
      "security": {
        "label": "Security",
        "description": "認証・認可・通信制御・鍵・監査"
      },
      "edge": {
        "label": "Edge / Robotics",
        "description": "デバイスとクラウドの境界（物理制御・安全の専用パックは今後追加）"
      },
      "research": {
        "label": "Research & Verification",
        "description": "技術調査・実験・性能測定・検証"
      }
    },
    "packDomains": {
      "distributed": [
        "backend",
        "distributed",
        "edge"
      ],
      "research": [
        "research"
      ],
      "go": [
        "backend"
      ],
      "gorm": [
        "backend",
        "database"
      ],
      "mysql": [
        "backend",
        "database"
      ],
      "graphql": [
        "backend",
        "frontend"
      ],
      "aws": [
        "infrastructure"
      ],
      "aws-networking": [
        "infrastructure",
        "security",
        "edge"
      ],
      "aws-security": [
        "infrastructure",
        "backend",
        "security"
      ],
      "aws-database": [
        "infrastructure",
        "backend",
        "database",
        "distributed"
      ],
      "aws-compute": [
        "infrastructure",
        "backend"
      ],
      "aws-messaging": [
        "infrastructure",
        "backend",
        "distributed",
        "edge"
      ],
      "aws-observability": [
        "infrastructure",
        "backend",
        "distributed",
        "security",
        "research",
        "edge"
      ]
    }
  },
  "expectedPacks": [
    "principles",
    "distributed",
    "research",
    "go",
    "gorm",
    "mysql",
    "graphql",
    "aws",
    "aws-networking",
    "aws-security",
    "aws-database",
    "aws-compute",
    "aws-messaging",
    "aws-observability"
  ],
  "knowledge": {
    "principles": [
      {
        "id": "explicit-state",
        "label": "未設定・明示値・状態を区別する",
        "description": "未設定、ゼロ値、失敗、結果不明を同じ値で表現しない。どの層が値や状態を決めるかを明確にする。",
        "checks": [
          "gorm-defaults",
          "state-transitions",
          "dist-source-of-truth"
        ]
      },
      {
        "id": "durable-effects",
        "label": "外部副作用と永続化の境界を守る",
        "description": "独立したシステム間の書き込みを一つの原子操作とみなさない。副作用の前後の停止と再処理を設計する。",
        "checks": [
          "db-atomicity",
          "dist-durability",
          "dist-unknown-outcome",
          "retries"
        ]
      },
      {
        "id": "bounded-demand",
        "label": "需要・容量・待ち時間を分ける",
        "description": "並列数、接続数、実際の処理量と処理能力を区別し、下流の容量を超えないよう制御する。",
        "checks": [
          "scale-growth",
          "resource-lifecycle",
          "aws-db-pool",
          "aws-msg-backlog"
        ]
      },
      {
        "id": "trust-boundary",
        "label": "到達性・認証・認可を独立させる",
        "description": "通信できること、主体の正当性、対象への操作権限は別の保証。境界ごとに必要な証明を確認する。",
        "checks": [
          "authz",
          "dist-isolation",
          "aws-sec-authz",
          "aws-sec-service-boundary"
        ]
      },
      {
        "id": "evidence-scope",
        "label": "観測された事実と因果を区別する",
        "description": "指標やテストが何を証明し、何を証明しないか明示する。比較条件と反証を用意する。",
        "checks": [
          "test-effectiveness",
          "research-conditions",
          "research-conclusion-scope",
          "aws-obs-causality"
        ]
      },
      {
        "id": "recovery-invariants",
        "label": "復旧後も業務の不変条件を守る",
        "description": "再起動、再接続、再試行でサービスが動くだけでは不十分。業務状態の整合性と安全な再開を確認する。",
        "checks": [
          "failure-modes",
          "concurrent-invariants",
          "dist-unknown-outcome",
          "aws-db-failover"
        ]
      }
    ],
    "cases": [
      {
        "id": "gorm-default",
        "label": "GORM：明示したfalseが意図と違う値で保存される",
        "description": "GORMのdefaultタグとゼロ値の扱いを題材にした仮想事例。アプリがfalseを指定したつもりでも、モデル定義によってはtrueが保存される。",
        "status": "illustrative",
        "principles": [
          "explicit-state",
          "evidence-scope"
        ],
        "checks": [
          "gorm-defaults",
          "state-transitions",
          "test-effectiveness"
        ],
        "assumptions": "boolフィールドにdefault:trueが設定され、未設定と明示falseを値型では区別できない構成。GORM・ドライバ・DBの版とタグは検証時に固定する。",
        "cause": {
          "label": "ゼロ値を未設定として扱うモデル",
          "description": "値型boolのfalseと未設定を区別できない。GORMのリテラルdefaultの補完が意図と異なるINSERT値を作る可能性がある。DB DEFAULTとは別の処理。"
        },
        "mitigation": {
          "label": "未設定と明示値を型で区別",
          "description": "ポインタ等でnilと&falseを表現し、初期値の責任をアプリかDBに明示する。既存のモデル・生成処理にも同じ設計を適用する。"
        },
        "verification": {
          "label": "未設定・false・trueの保存結果を比較",
          "description": "同じDBスキーマ、GORM版、タグでnil/false/trueを個別にINSERTし、発行SQL・保存結果・Create直後の構造体を記録する。",
          "expected": "明示falseがfalseとして保存され、未設定だけが合意した初期値になる。",
          "negative": "旧モデルも同条件で実行し、テストが意図した差を検出できるか確認する。"
        }
      },
      {
        "id": "proxy-connections",
        "label": "RDS Proxy：接続数が高止まりする",
        "description": "高いDB接続数の原因を切り分ける仮想事例。接続数だけからピン留めやCPU負荷を断定しない。",
        "status": "illustrative",
        "principles": [
          "bounded-demand",
          "evidence-scope"
        ],
        "checks": [
          "aws-db-proxy",
          "aws-db-pool",
          "aws-db-capacity",
          "aws-obs-causality"
        ],
        "assumptions": "複数のアプリタスクがProxyを経由する。高い接続数が観測されたという仮定で、実環境の計測結果ではない。",
        "cause": {
          "label": "接続保持・ピン留め・負荷の競合仮説",
          "description": "クライアントプール、Proxyのバックエンド保持、長いトランザクション、ピン留め、再接続集中が候補。どれが原因かは未特定。"
        },
        "mitigation": {
          "label": "接続区間ごとに計測してから設定を選ぶ",
          "description": "アプリ・Proxy・DBの接続を分けて集計し、セッション状態、借用待ち、CPU、待機を同時に記録。設定変更は原因と性能・正しさの比較に基づく。"
        },
        "verification": {
          "label": "接続プールとセッション状態の対照実験",
          "description": "直接接続とProxy経由、idle設定、同時実行、トランザクション・セッションSQLを一変数ずつ比較。メトリクスの定義と集計周期を固定する。",
          "expected": "各仮説が予測する接続数・pinned・borrow latencyの差を観測し、支持・反証・未確定を分ける。",
          "negative": "ピン留めのない対照条件でもDB接続数が保持されるか調べ、総接続数だけでは区別できないことを検証する。"
        }
      },
      {
        "id": "queue-duplicate",
        "label": "SQS：保存成功後の停止で二重更新",
        "description": "WorkerがDB更新を確定した直後、SQSの削除前に停止する仮想事例。",
        "status": "illustrative",
        "principles": [
          "durable-effects",
          "recovery-invariants"
        ],
        "checks": [
          "aws-msg-sqs-lifecycle",
          "aws-msg-ordering",
          "aws-msg-outbox",
          "dist-unknown-outcome",
          "db-atomicity"
        ],
        "assumptions": "少なくとも一度の配送を考慮すべきキューと、重複時に副作用が増えるDB更新。",
        "cause": {
          "label": "業務確定とメッセージ削除の非原子性",
          "description": "DB commit後・DeleteMessage前の停止で、同一業務メッセージが再配送されうる。FIFO送信重複排除だけではこの境界を守れない。"
        },
        "mitigation": {
          "label": "業務IDに基づく冪等処理",
          "description": "処理済みIDと業務更新を適切な原子境界で記録し、確定後に削除する。外部副作用には別の冪等契約や照合が必要。"
        },
        "verification": {
          "label": "commit直後の停止と再配送を試験",
          "description": "テスト環境でcommit後・削除前にWorker停止を注入し、同じ業務IDで再処理する。",
          "expected": "業務結果は一度分だけ確定し、再受信しても重複更新されない。",
          "negative": "冪等制御を外したテスト用実装では重複が検出されることを確かめる。"
        }
      },
      {
        "id": "cross-tenant",
        "label": "認証済みユーザーが別テナントのデータを取得",
        "description": "有効なJWTを持つ利用者が、別テナントのIDを指定してプロフィールを取得する仮想事例。",
        "status": "illustrative",
        "principles": [
          "trust-boundary"
        ],
        "checks": [
          "aws-sec-jwt",
          "aws-sec-authz",
          "authz",
          "dist-isolation"
        ],
        "assumptions": "ユーザー認証は成功するが、対象リソースの所有者またはテナントの判定が不足するAPI。",
        "cause": {
          "label": "認証と対象別認可の混同",
          "description": "JWTの正当性のみを確認し、操作・対象・テナントの許可を検証しない。"
        },
        "mitigation": {
          "label": "対象・操作単位の認可を適用",
          "description": "認証済み主体から権限を解決し、対象とテナント条件をサーバ側で検証する。一覧やバッチ等にも同じ境界を適用する。"
        },
        "verification": {
          "label": "許可・拒否の対照試験",
          "description": "合成データで本人、同一テナントの許可ユーザー、別テナント、権限不足の利用者を試す。",
          "expected": "明示的に許可された操作だけが成功し、拒否時に対象データや副作用が漏れない。",
          "negative": "対象別の認可を外したテスト用実装で越境アクセスの試験が失敗することを確認する。"
        }
      },
      {
        "id": "ecs-overlap",
        "label": "ECS：デプロイ時の新旧タスク共存で下流が逼迫",
        "description": "平常時は問題ないサービスでも、新旧タスクが重なるデプロイでDB接続の予算を超える仮想事例。",
        "status": "illustrative",
        "principles": [
          "bounded-demand",
          "evidence-scope",
          "recovery-invariants"
        ],
        "checks": [
          "aws-compute-deployment",
          "aws-compute-service-scale",
          "aws-db-pool",
          "aws-db-capacity"
        ],
        "assumptions": "ローリングデプロイ、desired 3、maximumPercent 200%、各タスクmax open 100。単純なクライアント上限は通常300、共存600。実際の接続数ではない。",
        "cause": {
          "label": "平常時だけを使った容量見積り",
          "description": "タスクの重複、Worker、移行、再接続の一時的な需要を除外している。上限が実接続数になるとは限らない。"
        },
        "mitigation": {
          "label": "最大共存時と下流の容量を合わせる",
          "description": "デプロイ方式と実タスク数の条件を確認し、Web/Worker/移行の接続予算を別々に積算する。Proxyの二つの接続区間も分ける。"
        },
        "verification": {
          "label": "負荷一定でデプロイ共存条件を比較",
          "description": "許可された試験環境で同じ負荷を保ち、平常時とデプロイ時のタスク数、接続、借用待ち、DB負荷、エラー率を比較する。",
          "expected": "共存時の容量と性能が合意した上限・SLO内に収まり、飽和条件では制御された失敗や待機になる。",
          "negative": "容量制限を小さくした隔離テストで、計測・アラームが下流飽和を検出できるか確認する。"
        }
      },
      {
        "id": "robot-unknown",
        "label": "ロボット制御：応答喪失後に実行結果が不明になる",
        "description": "物理操作の応答を受ける前に通信が途切れた仮想事例。実機の制御指示ではなく、安全な状態管理の学習用。",
        "status": "illustrative",
        "principles": [
          "durable-effects",
          "explicit-state",
          "recovery-invariants"
        ],
        "checks": [
          "dist-unknown-outcome",
          "dist-durability",
          "dist-source-of-truth",
          "state-transitions",
          "test-effectiveness"
        ],
        "assumptions": "実行要求の受理と物理結果の観測は別。通信断後に操作が実施されたか確定できない。",
        "cause": {
          "label": "タイムアウトを未実行とみなす",
          "description": "応答喪失は操作の不成立を証明しない。無条件再試行で意図しない重複動作が起きうる。"
        },
        "mitigation": {
          "label": "結果不明を明示し、安全な再開条件を設計",
          "description": "操作の意図と結果を区別して記録し、結果不明時は競合する自動再実行を避ける。信頼できる観測や人による安全確認を再開条件にする。"
        },
        "verification": {
          "label": "シミュレーションで応答喪失と再起動を試験",
          "description": "実機を使わず、仮想ポートで応答の喪失・再起動を注入。結果不明状態と再開条件が守られるか確認する。",
          "expected": "結果不明を成功・失敗と誤認せず、安全条件を満たすまで競合操作を開始しない。",
          "negative": "結果不明を自動的に失敗扱いするテスト用モデルで、安全性の不変条件違反を検出する。"
        }
      }
    ]
  }
};
