// Detailed AWS Database review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-database",
  "layer": "technology",
  "label": "AWS Database",
  "description": "RDS・Aurora・RDS Proxy・DynamoDBの選定、接続、整合性、性能、復旧を深掘り",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true,
  "groups": [
    {
      "label": "AWS Database：設計・Aurora・接続・復旧",
      "heading": "AWS database: relational design, connections and recovery",
      "checks": [
        {
          "id": "aws-db-selection",
          "label": "DB選定・アクセスパターン・整合性",
          "hint": "RDS、Aurora、DynamoDBの採用・移行",
          "text": "Trace actual read/write access patterns, invariants, transaction scope, query flexibility, tenant isolation, volume and operational requirements to database selection. Compare realistic relational and key-value alternatives, including the current design. Identify where denormalization, secondary indexes or cross-service consistency adds cost; do not prefer a database solely because it is managed or avoids joins.",
          "why": "JOINを避けること自体が目的ではない。DBの選択で、整合性の保証や検索・更新の実装責任が変わる。",
          "how": "① 操作別の読み書き・件数・条件を表にする。② 同時更新時に守る不変条件を定義。③ 候補の保証と負荷・費用・運用を比較。④ 足りない条件を明記する。",
          "badExample": "RDBのJOINが遅いと仮定し、任意検索や原子的な更新の要件を調べずDynamoDBを選ぶ。",
          "goodExample": "検索条件と更新境界から候補を比較し、代表データで測定して決める。",
          "references": [
            {
              "label": "DynamoDBの読み書き",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html"
            },
            {
              "label": "Auroraの仕組み",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html"
            }
          ]
        },
        {
          "id": "aws-db-aurora-topology",
          "label": "RDS・AuroraのストレージとWriter/Reader・AZ",
          "hint": "DBインスタンス、リードレプリカ、Multi-AZ変更",
          "text": "Distinguish durable storage redundancy from compute availability. Verify the actual RDS deployment type or Aurora cluster topology, writer and reader placement, failover targets and priorities, endpoint purpose and replication lag. Check which paths need read-after-write guarantees; do not assume a reader endpoint load balances individual SQL queries or that storage redundancy guarantees uninterrupted compute.",
          "why": "Auroraの共有ストレージの冗長性とDBインスタンスの冗長性は別。Readerへの分散でも直後の読み取りが古い可能性がある。",
          "how": "① Writer/ReaderとAZ、各エンドポイントを図にする。② 読み書きの接続先を追う。③ Writer障害・Reader障害時の残存容量を確認。④ 遅延・切替時の観測を定義する。",
          "badExample": "ストレージが複数AZにあるためReaderがなくても瞬時に復旧すると考える。",
          "goodExample": "必要な復旧時間に応じたReader配置と切替時の接続復旧を確認する。",
          "references": [
            {
              "label": "Auroraの高可用性",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html"
            },
            {
              "label": "Auroraのエンドポイント",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html"
            },
            {
              "label": "Auroraレプリケーション",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Replication.html"
            }
          ]
        },
        {
          "id": "aws-db-capacity",
          "label": "DB容量・ACU・ボトルネック",
          "hint": "インスタンスサイズ、Aurora Serverless容量、性能改善",
          "text": "Estimate database work from query frequency, rows processed, transaction duration and concurrency. Distinguish CPU, memory, I/O, locks, active sessions, connection ceilings and queueing. For Aurora serverless, verify min/max ACUs, engine/platform restrictions, scaling response and pause/resume conditions; capacity growth does not remove inefficient queries or contention. Correlate workload and database metrics under representative load before claiming the bottleneck.",
          "why": "DBの接続数だけではCPU使用率や処理能力は分からない。ACUを増やしてもロック競合が解決しない場合がある。",
          "how": "① 1操作あたりSQL数と頻度を集計。② CPU、DB Load、待機イベント、I/O、接続数を時系列で比較。③ 容量範囲・上限を確認。④ 一要因ずつ変えて負荷試験する。",
          "badExample": "CPUが高いという理由だけでDBを大型化し、実際には同じ行のロック待ちだった。",
          "goodExample": "待機イベントと実行計画で要因を切り分け、改善前後の負荷と応答時間を比較する。",
          "references": [
            {
              "label": "Aurora serverlessの仕組み",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.how-it-works.html"
            },
            {
              "label": "Aurora serverless容量設定",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.setting-capacity.html"
            }
          ]
        },
        {
          "id": "aws-db-pool",
          "label": "アプリ接続プール・接続予算・ライフサイクル",
          "hint": "接続設定、ECS/Lambda、DBタイムアウト変更",
          "text": "Inventory every DB client process and its open/idle limits, lifetimes, context timeouts and startup behavior. Calculate aggregate connection ceilings including deployment overlap, autoscaling, workers and migration tasks, distinguishing direct connections from proxy clients. Check wait/timeout behavior and database headroom; compare client connection churn and reuse instead of prescribing zero idle connections universally.",
          "why": "アプリ側プールを増やすと全プロセスの接続上限が増える。アイドル接続をなくすと接続確立コストや集中が増えることもある。",
          "how": "① プロセスごとの設定を確認。② 最大台数×上限を合計。③ DBの利用可能接続数と比較。④ プール待ち・接続確立・SQL時間を別々に測る。",
          "badExample": "通常3タスク×100だけを計算し、デプロイの新旧タスクとWorkerを無視する。",
          "goodExample": "通常・最大・デプロイ・障害復旧の接続予算を分け、プール設定を実測で決める。",
          "references": [
            {
              "label": "RDS Proxyの接続管理",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy-connections.html"
            },
            {
              "label": "ECSローリングデプロイ",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html"
            }
          ]
        },
        {
          "id": "aws-db-proxy",
          "label": "RDS Proxy・多重化・ピン留め・借用待ち",
          "hint": "Proxy導入、SQL/ドライバ、セッション状態変更",
          "text": "Trace app-to-proxy and proxy-to-DB connections separately. Verify transaction-level reuse, engine-specific session pinning triggers, client pool behavior, MaxConnectionsPercent, actual MaxDatabaseConnectionsAllowed, idle policy and borrow timeout. Distinguish total backend connections, active/borrowed connections, in-transaction sessions, session-pinned connections and borrow latency; never infer pinning from high total connections alone. Compare direct and proxy paths under controlled load; do not bypass pinning safeguards without proving session correctness.",
          "why": "ProxyのDB側接続が多いことと、ピン留めが多いことは別。Proxyがプールを保持しているだけの場合もある。",
          "how": "① 2区間の接続を図示。② エンジン別ピン留め仕様と発行SQLを照合。③ DatabaseConnections、MaxDatabaseConnectionsAllowed、DatabaseConnectionsCurrentlySessionPinned、DatabaseConnectionsBorrowLatency等を同じ条件で比較。④ 仮説ごとに実験する。",
          "badExample": "Auroraに800接続あるので800セッションがピン留めされていると断定する。",
          "goodExample": "クライアント数・DB側総数・ピン留め数・借用待ち・DB負荷を別々に測り、原因を検証する。",
          "references": [
            {
              "label": "RDS Proxyの用語",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy.howitworks.html"
            },
            {
              "label": "接続管理",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy-connections.html"
            },
            {
              "label": "ピン留めの回避",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-pinning.html"
            },
            {
              "label": "Proxyの監視",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.monitoring.html"
            }
          ]
        },
        {
          "id": "aws-db-failover",
          "label": "DBフェイルオーバー・DNS・結果不明・再試行",
          "hint": "DBの切替、Proxy、接続ドライバ、障害復旧",
          "text": "Trace writer failover, endpoint changes, DNS caching, existing connections, in-flight transactions and new connections for the actual engine and client. Identify which failures prove rollback and which leave commit outcome unknown; only retry safely under the operation's idempotency contract or after reconciliation. Verify timeout budgets and reconnect surge. RDS Proxy may improve recovery but does not guarantee uninterrupted transactions.",
          "why": "接続先が復旧しても、途中のトランザクションの結果が不明なことがある。再試行すると重複更新につながる。",
          "how": "① COMMIT前・後と応答喪失を分ける。② DNS/既存接続/新規接続を追う。③ 再試行可能な条件と冪等性を確認。④ 許可された環境で障害演習する。",
          "badExample": "COMMITの応答がタイムアウトしたため、決済の更新をそのまま再実行する。",
          "goodExample": "結果不明を区別し、冪等性キーや照合を使って安全に復旧する。",
          "references": [
            {
              "label": "Auroraフェイルオーバー",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-failover.html"
            },
            {
              "label": "RDS Proxyの用語",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy.howitworks.html"
            }
          ]
        },
        {
          "id": "aws-db-migration",
          "label": "DB移行・バックアップ・復元・ライフサイクル",
          "hint": "RDS/DynamoDB移行、エンジン更新、保持/削除変更",
          "text": "Trace migration, backfill, old/new application coexistence, rollback or forward recovery, including concurrent writes and checksums or business reconciliation. Verify backup/PITR retention, restore target and credentials/keys, deletion protection and recovery objectives for the actual engine or table. Verify restore behavior and data consistency, not just successful backup creation. Check parameter or engine changes requiring restart and safe sequencing.",
          "why": "移行の失敗後に安全に戻せるとは限らない。PITRから復元しても接続先や業務状態を戻す必要がある。",
          "how": "① 旧新の書き込みと移行を時系列にする。② 再実行・途中停止・整合性検証を確認。③ 復元先と鍵・接続先を確認。④ 復旧目標を演習で確認する。",
          "badExample": "バックアップがあるため破壊的DDLを同時にリリースしてよいと判断する。",
          "goodExample": "互換性のある段階的移行を行い、復旧・照合手順を事前検証する。",
          "references": [
            {
              "label": "Auroraの高可用性",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html"
            },
            {
              "label": "DynamoDBの読み書き",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Database：DynamoDB",
      "heading": "AWS database: DynamoDB",
      "checks": [
        {
          "id": "aws-db-dynamo-keys",
          "label": "DynamoDB・アクセスパターン・PK/SK・GSI",
          "hint": "DynamoDBキーや検索・インデックス変更",
          "text": "List each required access pattern with key conditions, sorting, pagination, expected item count and tenant scope. Verify partition/sort keys, GSI/LSI keys and projections, Query versus Scan and post-read FilterExpression cost. Check index write amplification, eventual GSI consistency and migration/backfill. Do not assume filters reduce all read capacity or a GSI supports strongly consistent reads.",
          "why": "DynamoDBではアクセスパターンからキーを設計する。GSIの追加で読み取りだけでなく書き込み負荷も変わる。",
          "how": "① 画面・API別に検索条件を列挙。② PK/SK/GSIで実行できるか確認。③ Query/Scan、読み取る件数、ページング、整合性を確認。④ 更新時のGSI負荷を見積もる。",
          "badExample": "任意の検索をScanとFilterで実現し、利用者が増えるほど全件読み取りが増える。",
          "goodExample": "必要な検索をキーとインデックスに対応付け、件数と容量を測る。",
          "references": [
            {
              "label": "DynamoDBの読み書き",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html"
            },
            {
              "label": "GSI",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html"
            },
            {
              "label": "読み取り整合性",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html"
            }
          ]
        },
        {
          "id": "aws-db-dynamo-consistency",
          "label": "DynamoDB・条件付き書き込み・トランザクション",
          "hint": "同時更新、在庫、台帳、冪等性、Global Tables",
          "text": "Identify invariants and required read consistency for each item or multi-item operation. Check conditional writes, version checks, transaction boundaries, duplicate requests and retry limits, including the actual idempotency token retention. Verify GSI and cross-Region consistency using the chosen global table mode; do not assume all replicas or streams expose an atomic multi-item transaction snapshot. Distinguish TTL cleanup from immediate logical expiry.",
          "why": "読み取ってから書き戻す間に他の更新が入る。TTLによる物理削除も期限到達時に即時実行される保証はない。",
          "how": "① 同時更新と重複を時系列で追う。② ConditionExpressionやTransactionで守れる条件を確認。③ 読み取り整合性とリージョン条件を確認。④ 期限判定をアプリ側でも検証する。",
          "badExample": "残数1を2リクエストが読み、両方が成功してしまう。",
          "goodExample": "条件付き更新で残数とバージョンを確認し、競合時は仕様に沿って拒否・再試行する。",
          "references": [
            {
              "label": "DynamoDBトランザクション",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transactions.html"
            },
            {
              "label": "同時更新",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_ImplementingVersionControl.html"
            },
            {
              "label": "読み取り整合性",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html"
            }
          ]
        },
        {
          "id": "aws-db-dynamo-capacity",
          "label": "DynamoDB・ホットパーティション・容量・費用",
          "hint": "キー分布、オンデマンド/プロビジョンド、GSI、負荷変更",
          "text": "Estimate read/write units from item sizes, request patterns, consistency, transactions and indexes. Evaluate hot keys and skew, partition-level limits, burst/ramp behavior, account/table quotas, GSI backpressure and retry amplification for the actual capacity mode. Check throttling reasons and latency; do not assume on-demand capacity removes hot partitions. Compare realistic cost and workload distributions.",
          "why": "テーブル全体の容量が十分でも、特定キーやGSIの負荷集中でスロットリングされることがある。",
          "how": "① キーごとのアクセス分布とアイテムサイズを確認。② RCU/WCU相当の負荷を計算。③ GSIの更新とスロットリング理由を確認。④ 偏った負荷で試験する。",
          "badExample": "全テナントを単一の状態キーに集中させ、オンデマンドだから問題ないと判断する。",
          "goodExample": "偏りのあるキーを特定し、アクセスパターンを保てる分散設計と費用を比較する。",
          "references": [
            {
              "label": "パーティション",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.Partitions.html"
            },
            {
              "label": "GSIのスロットリング",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/gsi-throttling.html"
            },
            {
              "label": "ホットパーティション",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/throttling-key-range-limit-exceeded-mitigation.html"
            }
          ]
        }
      ]
    }
  ]
});
