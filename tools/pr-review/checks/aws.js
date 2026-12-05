// AWS and CDK review checks. Sources are learning references; verify applicability to the actual workload.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws",
  "layer": "technology",
  "label": "AWS・CDK",
  "description": "要件→通信経路→権限→容量→障害→復旧→費用→デプロイを確認。各観点の「なぜ・どう確かめるか」から公式資料も読めます。",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true,
  "groups": [
    {
      "label": "AWS：設計・セキュリティ",
      "heading": "AWS architecture and security",
      "checks": [
        {
          "id": "aws-choice",
          "label": "サービス選定・責任共有・構成の妥当性",
          "hint": "AWSサービスの採用、構成や実行方式を変えるとき",
          "text": "Trace the workload requirements (traffic, latency, durability, availability, security, operating effort and budget) to the selected AWS services. Compare realistic alternatives including keeping the current design. Identify what AWS manages and what the workload owner must configure, monitor and recover. Flag unsupported guarantees, needless complexity or missing capabilities; do not require a service merely because it is popular.",
          "why": "マネージドサービスでもアプリの認可、データの保護、復旧などは利用者の責任として残る。必要以上の構成は費用と運用負担になる。",
          "how": "① 要件を数値・条件で書く。② 利用者→入口→処理→保存→外部依存の経路を描く。③ 各サービスの責任と代替案を公式資料で比較する。④ 選定理由が要件に結びつくか確認する。",
          "badExample": "将来利用者が増えるかもしれないという理由だけで、複数リージョンや多数のサービスを導入する。",
          "goodExample": "現時点の復旧目標・負荷・予算から最小構成を選び、構成を見直す条件を決める。",
          "references": [
            {
              "label": "Well-Architected Framework",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html"
            },
            {
              "label": "AWS責任共有モデル",
              "url": "https://aws.amazon.com/jp/compliance/shared-responsibility-model/"
            }
          ]
        },
        {
          "id": "aws-iam",
          "label": "IAM・信頼ポリシー・最小権限",
          "hint": "IAMロール、ポリシー、CIのOIDC、サービス権限を変更するとき",
          "text": "For each changed AWS identity, identify who can assume it (trust policy) and what actions it can perform on which resources under which conditions (permissions policies). Inspect effective access including resource policies, applicable guardrails and iam:PassRole. Separate deployment, task execution and application roles. Verify OIDC audience and subject against the actual repository/ref or environment protection rules. Flag concrete excessive access, missing permissions, or privilege escalation; do not reject a wildcard without checking whether the API supports resource-level restrictions.",
          "why": "誰がロールを引き受けられるかと、引き受けた後に何ができるかは別の問題。権限不足も過剰権限も障害になる。",
          "how": "① Principal・Action・Resource・Conditionを表にする。② AssumeRoleと実行権限を別々に読む。③ CDK synth/diffで生成ポリシーを見る。④ 必要ならIAM Access Analyzerなどの結果を確認する。",
          "badExample": "全サービスのCIに同じ管理者ロールを渡す。あるサービスのCI侵害が他サービスに波及する。",
          "goodExample": "サービス別にOIDC信頼条件と操作対象を絞り、必要な実行権限だけを付ける。",
          "references": [
            {
              "label": "IAMセキュリティのベストプラクティス",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
            },
            {
              "label": "ECSのIAMロール",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/security-iam-roles.html"
            },
            {
              "label": "IAMポリシー検証",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-reference-policy-checks.html"
            }
          ]
        },
        {
          "id": "aws-network",
          "label": "VPC・通信経路・公開境界",
          "hint": "VPC、サブネット、ALB、NAT、VPC Endpoint、Security Groupを変更するとき",
          "text": "Trace each changed ingress and egress path from the caller through DNS, routes, subnets, load balancers, security groups and relevant endpoint or network policies to the target, including return traffic and TLS boundaries. Identify unintended public or cross-environment paths and required paths that cannot work. Verify actual reachability rather than assuming a private subnet is authorization or a security group is the only control.",
          "why": "プライベートサブネットだけでは認可を保証できない。必要な通信が遮断されることもある。",
          "how": "① 通信元→通信先とポートを列挙。② ルート・SG・公開IP・入口を確認。③ 許可すべき経路と拒否すべき経路をそれぞれ確認。④ 実環境の確認がない場合は未検証とする。",
          "badExample": "内部向けAPIに外部から直接到達でき、入口で行う認証を迂回できる。",
          "goodExample": "公開入口と内部入口を区別し、ネットワーク制限に加えてアプリ側で認証・認可を強制する。",
          "references": [
            {
              "label": "Well-Architected セキュリティ設計原則",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html"
            },
            {
              "label": "AWS責任共有モデル",
              "url": "https://aws.amazon.com/jp/compliance/shared-responsibility-model/"
            }
          ]
        },
        {
          "id": "aws-edge",
          "label": "CloudFront・認証情報の転送・キャッシュ",
          "hint": "CloudFront、API公開、キャッシュポリシーを変更するとき",
          "text": "For changed CDN or API paths, verify which headers, cookies and query strings reach the origin and which values participate in the cache key. Check origin access restrictions, TLS on each hop, and whether authenticated or tenant-specific responses can be served to another caller. Confirm expected behavior with appropriate requests through the real entry point; synthesized configuration alone does not prove runtime behavior.",
          "why": "転送する情報とキャッシュを分ける情報は別。設定を間違えると認証失敗や別利用者への応答漏洩が起こる。",
          "how": "① viewerとoriginの通信を分けて描く。② Cache Policy・Origin Request Policy・TTL・TLSを確認。③ 異なる利用者のリクエストでキャッシュと認証を検証する。",
          "badExample": "利用者ごとに異なるAPI応答を共通キャッシュキーで保存する。",
          "goodExample": "認証済み応答はキャッシュを無効化するか、分離条件を根拠とともに定義し、別利用者で検証する。",
          "references": [
            {
              "label": "Cache PolicyとOrigin Request Policy",
              "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-how-origin-request-policies-and-cache-policies-work-together.html"
            },
            {
              "label": "オリジンへのヘッダー転送",
              "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/add-origin-custom-headers.html"
            }
          ]
        },
        {
          "id": "aws-secrets",
          "label": "資格情報・暗号化・ローテーション",
          "hint": "Secrets Manager、KMS、証明書、資格情報を変更するとき",
          "text": "Trace how changed credentials and sensitive data are created, stored, delivered, used, rotated and revoked. Check encryption and key policies, secret access, log and build artifact exposure, and behavior of existing sessions or tasks during rotation. Identify who owns emergency revocation and recovery; do not assume encryption replaces authorization.",
          "why": "安全に保存できても、過剰な取得権限やローテーション失敗で漏洩・停止が起きる。",
          "how": "① 秘密の発行者と利用者を列挙。② 保存先、取得権限、ログへの流出を確認。③ 更新時に既存タスクやDB接続がどうなるか追う。",
          "badExample": "DBパスワードを更新したが、既存タスクが古い値を使い続け、新規接続が失敗する。",
          "goodExample": "更新手順と接続再確立を定義し、隔離環境で通常更新と緊急失効を確認する。",
          "references": [
            {
              "label": "IAMセキュリティのベストプラクティス",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
            },
            {
              "label": "AWS責任共有モデル",
              "url": "https://aws.amazon.com/jp/compliance/shared-responsibility-model/"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS：可用性・性能・運用",
      "heading": "AWS reliability, performance and operations",
      "checks": [
        {
          "id": "aws-availability",
          "label": "可用性・障害範囲・AZ依存",
          "hint": "タスク数、AZ配置、共有リソース、可用性目標を変更するとき",
          "text": "Trace a relevant failure of a task, dependency, Availability Zone or shared component. Identify remaining usable capacity, routing, recovery behavior and common failure dependencies. Compare the resulting availability to the stated requirement, including whether a single-AZ or single-component trade-off is intentional. Do not claim multi-AZ placement alone proves availability.",
          "why": "複数AZにネットワークを配置しても、タスクや依存先が一つなら停止する場合がある。",
          "how": "① 障害対象を一つ選ぶ。② 残る経路・処理能力・データを図にする。③ 復旧までの時間と依存先を確認。④ 開発環境と本番要件を区別する。",
          "badExample": "2AZのVPCなのでサービスも必ず無停止だと判断する。",
          "goodExample": "タスク・DB・出口経路の障害を個別に想定し、要求に応じた冗長性と復旧試験を定める。",
          "references": [
            {
              "label": "Reliability Pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html"
            }
          ]
        },
        {
          "id": "aws-capacity",
          "label": "容量・オートスケール・クォータ",
          "hint": "ECSタスク数、CPU/メモリ、負荷、AWS利用上限を変更するとき",
          "text": "Estimate peak and steady-state demand per changed component, including fan-out, concurrent jobs, deployment overlap and recovery surges. Identify the limiting resource and service quotas in the actual account and Region. Check scaling signals, min/max capacity, reaction time, downstream budgets and behavior at saturation. Label estimates and require representative measurements for unverified limits.",
          "why": "アプリを増やすとDB接続や外部API呼び出しも増える。上限に達すればオートスケールだけでは解決しない。",
          "how": "① 1リクエスト/Jobあたりの処理量を見積もる。② 最大同時実行数とデプロイ時の増分を掛ける。③ CPU・メモリ・DB・クォータを比較。④ 負荷試験で前提を確認する。",
          "badExample": "ECSを10タスクまで増やすが、DBや外部APIの許容量は調べていない。",
          "goodExample": "ピーク時とデプロイ時のタスク数から下流負荷を計算し、スケール上限と過負荷時の制御を設計する。",
          "references": [
            {
              "label": "サービスクォータの管理",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel01.html"
            },
            {
              "label": "クォータの監視",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel01-bp04.html"
            }
          ]
        },
        {
          "id": "aws-db-connections",
          "label": "RDS・Aurora・Proxyの接続予算",
          "hint": "DB接続プール、RDS Proxy、ECSスケール、DBフェイルオーバーを変更するとき",
          "text": "For changed database connectivity, calculate application connection ceilings across all processes, including old and new tasks during rollout, workers and migration jobs. Distinguish direct DB connections, proxy client connections and proxy backend connections. If RDS Proxy is used, verify engine-specific pinning, usable backend limits and borrow latency; do not infer active work or pinning from total connections alone. Check behavior during exhaustion, credential rotation and failover against evidence.",
          "why": "アプリの接続数、Proxyのクライアント接続数、DB側接続数は別の指標。Proxyを使ってもDBの負荷が必ず下がるわけではない。",
          "how": "① アプリ→Proxy→DB（直接接続ならアプリ→DB）を描く。② 各プロセスのmax openと最大台数を集計。③ Proxy使用時はDatabaseConnections・MaxDatabaseConnectionsAllowed・DatabaseConnectionsCurrentlySessionPinned・DatabaseConnectionsBorrowLatencyなどを別々に確認。④ 同時実行・障害時を実測する。",
          "badExample": "3タスク×100接続だけを見て、デプロイ時の6タスクやWorkerを無視する。ProxyのDB接続数をピン留め数とみなす。",
          "goodExample": "各層の接続予算を分け、旧新タスクの共存を含む負荷試験で接続数・待機時間・DB負荷を照合する。",
          "references": [
            {
              "label": "RDS Proxyの接続管理",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-connections.html"
            },
            {
              "label": "セッションピン留め",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-pinning.html"
            },
            {
              "label": "CloudWatchのProxy指標",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.monitoring.html"
            }
          ]
        },
        {
          "id": "aws-recovery",
          "label": "バックアップ・復元・RPO/RTO",
          "hint": "DB・ストレージ・バックアップ・削除保護を変更するとき",
          "text": "Identify recoverable data and required RPO (acceptable data loss) and RTO (acceptable recovery time). Check retention, deletion protection, encryption/key access, restore location, application reconnection, post-restore consistency and any required reprocessing. Distinguish backup creation, failover and verified restoration; require recovery evidence before claiming the objectives are met.",
          "why": "バックアップがあることと、業務を復旧できることは違う。データが戻ってもサービスや外部システムと食い違うことがある。",
          "how": "① どのデータをいつまでに戻す必要があるか確認。② バックアップ保持と復元手順を読む。③ 復元先・接続変更・業務整合性を確認。④ 復元演習で失った時間・データ量を測る。",
          "badExample": "Auroraの削除保護とスナップショットがあるので復旧可能と断定する。",
          "goodExample": "隔離環境への復元、接続先の変更、整合性確認を演習し、実測RPO/RTOを記録する。",
          "references": [
            {
              "label": "Auroraのポイントインタイム復元",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-pitr.html"
            },
            {
              "label": "Reliability Pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html"
            }
          ]
        },
        {
          "id": "aws-delivery",
          "label": "CI/CD・成果物・新旧共存・切り戻し",
          "hint": "ECR、ECS、CodePipeline、マイグレーションやデプロイを変更するとき",
          "text": "Trace the release from commit to immutable artifact, approval, migration, deployment, health evaluation and rollback. Verify artifact identity across stages, permissions, ordering, concurrency, health checks, old/new compatibility and rollback limitations for persistent changes. Check the actual deployment controller and its supported failure detection; do not assume a green pipeline means a healthy business flow.",
          "why": "ビルド成功と本番稼働は別。旧新アプリが混在する間のDB互換性や、異なる成果物での移行は事故につながる。",
          "how": "① Commit→Image digest→Migration→Deployを追う。② タスクの入れ替え・ヘルスチェック・失敗時の停止条件を確認。③ 新旧アプリとDBの組み合わせを試験する。",
          "badExample": "可変タグを各ステージで取得し、移行とデプロイで異なるイメージを使う可能性がある。",
          "goodExample": "同じダイジェストを両ステージで使い、互換性と失敗時の復旧手順を検証する。",
          "references": [
            {
              "label": "ECSデプロイ失敗の検出",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-failure-detection.html"
            },
            {
              "label": "ECSローリングデプロイ",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html"
            }
          ]
        },
        {
          "id": "aws-observability",
          "label": "監視・アラーム・障害の切り分け",
          "hint": "CloudWatch、監視、運用手順、障害対応を変更するとき",
          "text": "Map changed user or business outcomes to actionable metrics, logs, traces and alarms. For each critical failure, identify signal, dimensions, threshold/window, missing-data behavior, recipient and response. Check whether service-level health can hide downstream or business failures, whether retention and sensitive data handling fit requirements, and whether the runbook has been exercised.",
          "why": "CPUが正常でも認証や業務処理だけ失敗することがある。通知だけでは復旧できない。",
          "how": "① 正常な利用者の操作と失敗時の兆候を列挙。② 各兆候を観測する指標・ログを対応づける。③ 誰が何をするか確認。④ アラームと復旧手順を検証する。",
          "badExample": "CPU使用率だけ監視し、依存先タイムアウトや記帳失敗を検出できない。",
          "goodExample": "応答時間・エラー率・業務完了率と依存先指標を対応づけ、担当者と初動を定める。",
          "references": [
            {
              "label": "運用上の優秀性の設計原則",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html"
            }
          ]
        },
        {
          "id": "aws-cost",
          "label": "固定費・従量費・データ転送・運用費",
          "hint": "新しいAWSサービスやリソース、処理頻度、通信量を変更するとき",
          "text": "Estimate the incremental monthly cost using current regional pricing and stated workload assumptions, separating fixed or minimum charges from usage-driven costs. Include relevant compute, storage, requests, logging, data transfer, NAT or endpoint charges, backup and operating effort. Compare baseline, expected and peak cases against budget, and identify controllable waste without compromising required safety or reliability.",
          "why": "安価なサービスでも通信回数やログ量が増えると費用が膨らむ。低トラフィックでは固定費が支配的になる場合もある。",
          "how": "① リソース数×稼働時間、リクエスト数、GB、保持期間を列挙。② リージョン別料金を確認。③ 平常・ピーク・アイドルの月額差分を計算。④ 見積もりと実請求を照合する。",
          "badExample": "マイクロサービスを増やす際に、ALB・NAT・DB・ログの固定費や通信費を考慮しない。",
          "goodExample": "固定費と従量費を分け、利用量の増加に応じた費用と、不要時に縮小できる条件を明示する。",
          "references": [
            {
              "label": "コスト最適化の設計原則",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-design-principles.html"
            },
            {
              "label": "データ転送費のモデル化",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/cost04-bp02.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS CDK：変更と検証",
      "heading": "AWS CDK and infrastructure verification",
      "checks": [
        {
          "id": "aws-cdk-change",
          "label": "CDK・CloudFormationの置換・削除・依存関係",
          "hint": "CDKのConstruct ID、Stack、リソース設定を変更するとき",
          "text": "Review synthesized CloudFormation differences against the base and, when authorized, the deployed stack. Identify replacements, deletions, changed logical IDs, security changes, cross-stack dependencies and stateful resource retention or migration. Check the service-specific update behavior and deployment order. Do not equate successful synthesis with safe deployment or run deploy/destroy without explicit authorization.",
          "why": "CDKの見た目だけのリファクタリングでも論理IDの変化によってAWS上のリソースが置換される場合がある。",
          "how": "① base/headのsynthを比較。② 対象環境のcdk diffが取得可能なら置換・削除・権限差分を確認。③ DBなどの保持方針と移行計画を読む。④ 本番を変更せずにレビューする。",
          "badExample": "DBのConstruct IDを変更し、TypeScriptのテストだけで安全と判断する。",
          "goodExample": "論理ID・置換の有無と保持方針を確認し、必要なら状態を保持する移行手順を設計する。",
          "references": [
            {
              "label": "CDKベストプラクティス",
              "url": "https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html"
            },
            {
              "label": "CDK識別子",
              "url": "https://docs.aws.amazon.com/cdk/v2/guide/identifiers.html"
            },
            {
              "label": "cdk diff",
              "url": "https://docs.aws.amazon.com/cdk/v2/guide/ref-cli-cmd-diff.html"
            }
          ]
        },
        {
          "id": "aws-cdk-evidence",
          "label": "IaCテストと実環境の証拠・ドリフト",
          "hint": "CDKテスト、構成検証、環境差異を変更するとき",
          "text": "Check that changed infrastructure guarantees have appropriate template assertions, policy checks or integration tests. Distinguish TypeScript compilation, synthesis, template checks, deployed configuration, runtime behavior and recovery evidence. Verify the target account/Region/context and known drift where relevant. Require a specific missing verification when a conclusion depends on it; never claim deployment or runtime verification from static evidence alone.",
          "why": "synthやcdk-nagの成功は重要だが、実際の認証・通信・復旧が成功する保証ではない。",
          "how": "① 設計上の主張→生成テンプレート→テスト→実環境の検証を対応づける。② 違反を入れるとテストが落ちるか確認。③ 未検証の主張を分離する。",
          "badExample": "CloudFrontの設定テストが成功したので、実際のトークン転送も成功したと記録する。",
          "goodExample": "テンプレートで設定を検証し、許可された検証環境で認証付きリクエストを実行する。結果は証拠の種類ごとに記録する。",
          "references": [
            {
              "label": "CDKベストプラクティス",
              "url": "https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html"
            },
            {
              "label": "パフォーマンスの監視・テスト",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/perf05.html"
            }
          ]
        }
      ]
    }
  ]
});
