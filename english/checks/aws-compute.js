// Detailed AWS Compute review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-compute",
  "layer": "technology",
  "label": "AWS Compute",
  "description": "ECS・Fargate・EC2・Lambdaの選定、スケール、起動停止、デプロイ、費用を深掘り",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true,
  "groups": [
    {
      "label": "AWS Compute：選定・ECS・EC2",
      "heading": "AWS compute: workload placement and containers",
      "checks": [
        {
          "id": "aws-compute-selection",
          "label": "実行基盤の選定・ECS/Fargate/EC2/Lambda",
          "hint": "サービス、ワーカー、バッチの実行方式を決めるとき",
          "text": "Compare realistic compute options using workload duration, traffic shape, latency, concurrency, CPU/memory, persistence, networking, startup and shutdown needs, operational responsibility and regional pricing. Verify limits for the actual Lambda offering or container/instance type; avoid applying event-function constraints to other offerings. Separate request-serving, scheduled and durable background work where their scaling or failure requirements differ.",
          "why": "実行方式を変えると課金だけでなく、処理の寿命・再実行・運用責任が変わる。",
          "how": "① Web/Worker/Batchの負荷と寿命を一覧化。② ECS/Fargate/EC2/Lambdaの適用条件を比較。③ 障害・デプロイ・アイドル時のコストを見積もる。",
          "badExample": "常駐ワーカーとWebを同じスケール条件にして、Webの増加でワーカーも増える。",
          "goodExample": "実行寿命・負荷・責務に合わせて分離するか一体化するか判断する。",
          "references": [
            {
              "label": "ECSサービス",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html"
            },
            {
              "label": "Lambdaアプリ設計",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/concepts-application-design.html"
            }
          ]
        },
        {
          "id": "aws-compute-task",
          "label": "ECS Task Definition・CPU/Memory・起動条件",
          "hint": "タスク定義、イメージ、リソース、起動依存を変更",
          "text": "Check task/container CPU, memory, architecture, ephemeral storage, essential containers, dependency conditions, image digest and startup dependencies. Distinguish task execution role from application task role. Inspect actual platform support, startup resource limits and failure evidence such as stopped task reasons. Verify OOM, image/secret retrieval and health behavior under expected load.",
          "why": "コンテナが起動しない原因はコード以外に、CPU/メモリ、IAM、ネットワーク、イメージ取得もある。",
          "how": "① Task Definitionと実行基盤を確認。② CPU/Memory/Storageと負荷を比較。③ イメージ・Secret・ログの取得経路とロールを追う。④ 起動失敗時の理由を確認する。",
          "badExample": "メモリ制限を下げたが、ピークでOOMになり再起動を繰り返す。",
          "goodExample": "実測メモリとピークを確認し、起動・正常・異常時をテストする。",
          "references": [
            {
              "label": "Fargateタスク定義",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html"
            },
            {
              "label": "停止タスクのエラー",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/stopped-task-errors.html"
            }
          ]
        },
        {
          "id": "aws-compute-service-scale",
          "label": "ECS Service Auto Scaling・シグナル・下流予算",
          "hint": "desiredCount、CPU/メモリ、キュー、オートスケール",
          "text": "Trace scaling signals to the workload bottleneck. Verify min/max/desired count, policy cooldowns and reaction time, task placement, subnet IPs and quotas; estimate downstream calls and connections at peak, deployment overlap and recovery. Check behavior at saturation and scale-in. For queue workers consider backlog and processing rate, not CPU alone; do not assume more tasks increase throughput linearly.",
          "why": "スケールアウトは処理枠を増やすが、DBや外部APIに余裕がなければ障害を拡大させる。",
          "how": "① タスク1台の処理能力と下流負荷を測る。② スケール条件と最大台数を確認。③ 下流の上限・IP・クォータを比較。④ 増加・減少・過負荷を試験する。",
          "badExample": "CPUだけで10台に増やし、各タスクのDBプール合計がDB上限を超える。",
          "goodExample": "下流の予算から台数上限と同時実行制御を決める。",
          "references": [
            {
              "label": "ECS Service Auto Scaling",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html"
            },
            {
              "label": "ECSサービス定義",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service_definition_parameters.html"
            }
          ]
        },
        {
          "id": "aws-compute-deployment",
          "label": "ECSデプロイ・新旧タスク・ヘルス・切り戻し",
          "hint": "ローリング/Blue-Green、タスク入替、デプロイ設定",
          "text": "Identify actual deployment controller and strategy. For rolling deployments calculate allowed running/pending and minimum healthy tasks from desired count and percentage rounding; check whether a task can start or stop. For other strategies verify their real overlap and traffic switching. Check capacity, image identity, health and failure detection, migrations, old/new compatibility, rollback and long-lived connections. Do not equate deployment completion with zero downtime.",
          "why": "通常の台数とデプロイ時の最大台数は違う。設定によってはタスクを開始・停止できず、デプロイが進まない。",
          "how": "① 実際のcontrollerとstrategyを確認。② desiredCountと割合から新旧共存台数を計算。③ CPU/IP/DB接続予算とヘルス条件を確認。④ 新旧混在・失敗・rollbackを検証。",
          "badExample": "3台のローリング更新で最大200%だが、DB接続やIPを3台分しか見積もらない。",
          "goodExample": "最大6台を例に下流予算を確認し、実設定と実際のタスク数で検証する。",
          "references": [
            {
              "label": "ECSローリングデプロイ",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html"
            },
            {
              "label": "サービス定義",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service_definition_parameters.html"
            }
          ]
        },
        {
          "id": "aws-compute-shutdown",
          "label": "ECS停止・SIGTERM・ドレイン・再処理",
          "hint": "Worker、Subscription、長いリクエスト、タスク停止",
          "text": "Trace task termination and traffic deregistration for the actual runtime. Check signal delivery to the process, readiness removal, stop timeout, cancellation, in-flight request/job completion or durable checkpoint, lease release and safe retry. Account for forced termination and duplicate processing; verify long-lived connections reconnect safely and health checks do not restart healthy tasks due to a shared dependency outage.",
          "why": "タスクは永遠に動き続けない。処理途中で停止すると未完了・二重処理・大量再接続が発生する。",
          "how": "① 停止開始から強制終了までの時間軸を作る。② 新規受付・処理中・再接続を追う。③ 失われる状態と再処理の仕組みを確認。④ 停止途中で故障するテストを行う。",
          "badExample": "Workerがジョブをメモリに保持し、終了シグナル後に失われる。",
          "goodExample": "受付停止と安全な再処理を設計し、強制停止でも不変条件を守る。",
          "references": [
            {
              "label": "ECSタスクライフサイクル",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-lifecycle-explanation.html"
            },
            {
              "label": "Fargateタスク定義",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html"
            }
          ]
        },
        {
          "id": "aws-compute-ec2",
          "label": "EC2・Auto Scaling・インスタンス更新・運用責任",
          "hint": "EC2/ASG、ECS on EC2、AMI、Spotの変更",
          "text": "Check instance type, OS/AMI lifecycle, patching, instance role, storage persistence, health checks, Auto Scaling capacity and replacement strategy. Trace launch, readiness, scale-in, draining, Spot interruption where applicable and recovery of in-flight work. Distinguish instance health from application health and ensure deployment capacity and state survival. Compare operational burden with managed alternatives.",
          "why": "EC2ではOS更新やインスタンスの置換など、Fargateとは異なる運用責任がある。",
          "how": "① インスタンスとコンテナの台数・配置を確認。② AMI更新とASGの置換設定を追う。③ ローカル状態と終了時の処理を確認。④ 実際の復旧目標と比較する。",
          "badExample": "インスタンスを交換するとローカルディスク上の重要データが失われる。",
          "goodExample": "永続化先を明確にし、インスタンス交換・ドレイン・復旧を検証する。",
          "references": [
            {
              "label": "ECSマネージドインスタンスドレイン",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/managed-instance-draining.html"
            },
            {
              "label": "EC2 Auto Scaling Instance Refresh",
              "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-instance-refresh.html"
            }
          ]
        },
        {
          "id": "aws-compute-cost",
          "label": "Computeの費用・性能・計測",
          "hint": "CPU/メモリ、稼働時間、実行方式、料金変更",
          "text": "Compare incremental compute costs with current regional pricing and actual workload assumptions, including idle capacity, runtime/memory, minimum charges, provisioned concurrency, storage, networking, logging and deployment overlap as applicable. Distinguish utilization from billing dimensions and fixed from variable costs. Measure representative latency/throughput and tail behavior; do not optimize cost by violating reliability or safety requirements.",
          "why": "CPU利用率が低いことと料金が低いことは同義ではない。課金単位や最低構成で逆転する。",
          "how": "① 負荷・実行時間・メモリ・稼働台数を測る。② 実行方式ごとの料金単位を確認。③ 平常・ピーク・アイドル・デプロイで比較。④ 実請求と測定を照合する。",
          "badExample": "LambdaとECSの単価だけを比較して、常駐台数や実行時間、ログ費用を無視する。",
          "goodExample": "同じ業務負荷と応答目標を前提に月額と運用費を比較する。",
          "references": [
            {
              "label": "AWS Fargate料金",
              "url": "https://aws.amazon.com/fargate/pricing/"
            },
            {
              "label": "AWS Lambda料金",
              "url": "https://aws.amazon.com/lambda/pricing/"
            },
            {
              "label": "EC2料金",
              "url": "https://aws.amazon.com/ec2/pricing/"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Compute：Lambda",
      "heading": "AWS compute: Lambda",
      "checks": [
        {
          "id": "aws-compute-lambda-runtime",
          "label": "Lambda実行環境・初期化・状態・タイムアウト",
          "hint": "Lambdaのハンドラ、キャッシュ、処理時間、メモリ変更",
          "text": "Verify the chosen Lambda runtime and invocation model. Check initialization and reuse, mutable state and tenant isolation, temporary storage, timeout and memory/CPU trade-offs, external call budgets and credential/client refresh. Treat execution environment reuse as opportunistic, not durable state; check cold starts and behavior after timeout or reset under the actual offering.",
          "why": "実行環境が再利用されても次回も同じ環境になる保証はない。グローバル状態に利用者の情報を残すと漏洩につながる。",
          "how": "① 初期化時と呼出時の処理を分ける。② タイムアウト・メモリ・一時領域を確認。③ 利用者依存状態の残存と外部接続を調べる。④ cold/warm/timeoutを試験する。",
          "badExample": "前回呼出しの利用者データをグローバル変数に保持して次の利用者に返す。",
          "goodExample": "共有してよいクライアントとリクエスト固有の状態を分離する。",
          "references": [
            {
              "label": "Lambdaベストプラクティス",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html"
            },
            {
              "label": "Lambdaアプリ設計",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/concepts-application-design.html"
            }
          ]
        },
        {
          "id": "aws-compute-lambda-concurrency",
          "label": "Lambda同時実行・予約/プロビジョンド・下流制限",
          "hint": "Lambdaの同時実行、レート、DBやAPIアクセス",
          "text": "Estimate concurrent executions using arrival rate and duration under stated steady-state assumptions, then test burst, tail latency and retries. Verify actual account/function/event-source concurrency quotas, scaling behavior and reserved versus provisioned concurrency; distinguish warm capacity from a hard limit. Check downstream connection or request ceilings and throttle/backpressure behavior for each invocation model.",
          "why": "短時間に多数実行されるとDBや外部APIに負荷が集中する。プロビジョンド同時実行はそれ自体が最大同時実行の制限ではない。",
          "how": "① 平常時の到着率×平均処理秒数を概算。② バースト・長い処理・再試行を追加。③ 関数とイベントソースの制限を確認。④ 下流負荷とスロットリングを測る。",
          "badExample": "プロビジョンド同時実行数10を設定したのでDB接続も最大10と考える。",
          "goodExample": "予約同時実行やイベントソースの制限を適切に設定し、下流の許容量で検証する。",
          "references": [
            {
              "label": "Lambda同時実行",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html"
            },
            {
              "label": "予約同時実行",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html"
            },
            {
              "label": "SQSのスケーリング",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html"
            }
          ]
        },
        {
          "id": "aws-compute-lambda-events",
          "label": "Lambda呼び出し方式・再試行・バッチ・重複",
          "hint": "同期/非同期呼び出し、SQS/Streams/Event Source Mapping変更",
          "text": "Identify who invokes the function and owns retries for synchronous, asynchronous or polled event-source invocations. Verify source-specific delivery, batch failure, visibility/age/retention, retry limits, destinations or DLQ, throttling and duplicate or out-of-order handling. For partial batch responses check source-specific ordering rules. Test failures before and after side effects and safe reprocessing; do not assume invocation success proves every record succeeded.",
          "why": "呼出方式によって失敗時の責任が異なる。バッチの一部失敗で成功済みレコードも再処理されることがある。",
          "how": "① 呼出元・再試行する主体を特定。② バッチ・再試行・保持期間・失敗先を確認。③ 冪等性と順序制約を確認。④ 部分失敗と再処理を試験する。",
          "badExample": "10件中1件失敗したとき、残り9件の副作用が再実行される。",
          "goodExample": "ソースの仕様に応じた部分失敗処理と冪等性を設計する。",
          "references": [
            {
              "label": "非同期呼出しエラー処理",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html"
            },
            {
              "label": "イベントソースマッピング",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html"
            },
            {
              "label": "Lambdaベストプラクティス",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html"
            }
          ]
        }
      ]
    }
  ]
});
