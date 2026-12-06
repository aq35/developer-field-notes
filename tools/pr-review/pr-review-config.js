// Keep the review wording here so the same configuration works in file:// and on GitHub Pages.
window.prReviewConfig = {
  "version": "dev",
  "targets": {
    "infrastructure": {
      "label": "インフラ",
      "heading": "Infrastructure",
      "checks": [
        {
          "id": "infra-deploy",
          "label": "適用順序・切り戻し",
          "text": "Check deployment order, downtime, and rollback feasibility."
        },
        {
          "id": "infra-access",
          "label": "アクセス権限・ネットワーク",
          "text": "Check whether changes to permissions and network rules preserve intended access boundaries."
        },
        {
          "id": "infra-reliability",
          "label": "障害時の復旧・監視",
          "text": "Check recovery behavior and whether monitoring detects the failures introduced by this change."
        },
        {
          "id": "infra-cost",
          "label": "容量・運用コスト",
          "text": "Check the expected capacity and ongoing cost of changed resources."
        }
      ]
    },
    "backend": {
      "label": "バックエンド",
      "heading": "Backend"
    },
    "mobile": {
      "label": "スマホアプリ",
      "heading": "Mobile app",
      "checks": [
        {
          "id": "mobile-flow",
          "label": "画面遷移・操作のしやすさ",
          "text": "Check navigation, back behavior, and accessibility in affected user flows."
        },
        {
          "id": "mobile-lifecycle",
          "label": "通信切断・バックグラウンド復帰",
          "text": "Check offline behavior, interrupted requests, and state restoration after returning to the app."
        },
        {
          "id": "mobile-compatibility",
          "label": "OS・端末差・権限",
          "text": "Check affected OS versions, device sizes, and behavior when permissions are denied."
        },
        {
          "id": "mobile-update",
          "label": "アプリ更新・保存データ",
          "text": "Check upgrade behavior and compatibility with existing local data and server APIs."
        }
      ]
    },
    "web": {
      "label": "WEBアプリ",
      "heading": "Web app",
      "checks": [
        {
          "id": "web-layout",
          "label": "画面幅・ブラウザ対応",
          "text": "Check layout and behavior across supported browsers and viewport sizes."
        },
        {
          "id": "web-accessibility",
          "label": "キーボード操作・アクセシビリティ",
          "text": "Check keyboard navigation, focus behavior, and accessible names in changed interfaces."
        },
        {
          "id": "web-forms",
          "label": "フォーム入力・エラー表示",
          "text": "Check validation, pending and error states, and duplicate form submissions."
        },
        {
          "id": "web-navigation",
          "label": "ページ遷移・状態の保持",
          "text": "Check direct links, back and forward navigation, and whether state is restored as intended."
        }
      ]
    }
  },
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
  ]
};
