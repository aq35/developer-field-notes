// AWS service-specific review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-messaging",
  "label": "AWS Messaging",
  "description": "SQS・SNS・EventBridgeの配送、再試行、順序、滞留、業務の完了を確認",
  "groups": [
    {
      "label": "AWS Messaging：配送と順序",
      "heading": "AWS messaging: delivery and ordering",
      "checks": [
        {
          "id": "aws-msg-selection",
          "label": "SQS・SNS・EventBridgeの責務と選定",
          "hint": "非同期処理・イベント駆動の導入や構成変更",
          "text": "Trace producer, broker, routing, consumers and durable business state. Compare queues for buffering work, pub/sub for fan-out, and event buses for routing, using the actual source/target guarantees, ordering, retention, replay, latency, throughput, security and cost. Identify where backpressure, delivery and recovery are owned; do not equate broker acceptance with consumer completion.",
          "why": "似たサービスでも、待ち行列・複数配信・ルーティングの役割は違う。",
          "how": "① 発行→配送→受信→業務完了を図にする。② 必要な配信先と保証を列挙。③ サービスの仕様と失敗時の責任を比較。",
          "badExample": "SNSのPublish成功をすべての処理の完了とみなす。",
          "goodExample": "配送と業務結果の記録を分け、失敗を追跡する。",
          "references": [
            {
              "label": "SQS・SNS・EventBridge選定ガイド",
              "url": "https://docs.aws.amazon.com/decision-guides/latest/decision-guides/sns-or-sqs-or-eventbridge.html"
            }
          ]
        },
        {
          "id": "aws-msg-sqs-lifecycle",
          "label": "SQS・Visibility Timeout・削除・重複",
          "hint": "SQSの送受信・Worker・Lambda連携",
          "text": "Trace send, receive, visibility expiry or extension, durable side effects, acknowledgement/delete and redelivery. Check timeouts against processing duration and failure modes, receipt handles, duplicate processing and consumer idempotency, including a crash after commit but before delete. Do not treat visibility as a distributed lock or delete before durable completion.",
          "why": "Visibility Timeoutは受信したメッセージを一定時間見えなくする仕組み。重複を完全に防ぐわけではない。",
          "how": "① 受信→処理→保存→削除の順序を確認。② 処理中の期限切れや停止を想定。③ 同じメッセージで副作用が二重に起きないか確認。",
          "badExample": "DB更新後に停止し、再受信で残高が二重更新される。",
          "goodExample": "業務IDを使った冪等処理と保存後の削除を設計し、クラッシュ時を試験する。",
          "references": [
            {
              "label": "SQS Visibility Timeout",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
            },
            {
              "label": "SQS障害復旧",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/designing-for-outage-recovery-scenarios.html"
            }
          ]
        },
        {
          "id": "aws-msg-ordering",
          "label": "SQS Standard/FIFO・順序・重複排除",
          "hint": "FIFO化・MessageGroupId・順序保証変更",
          "text": "Identify the required ordering scope and whether events are snapshots, deltas or commands. Verify Standard versus FIFO guarantees, MessageGroupId partitioning, producer deduplication IDs/window and consumer behavior after visibility expiry, replay or DLQ redrive. Do not claim end-to-end exactly-once side effects from FIFO producer deduplication. Check head-of-line blocking and hot groups.",
          "why": "FIFOの順序はグループ単位。送信重複排除と業務上の副作用の一度だけの実行は別。",
          "how": "① 順序が必要な対象を決める。② グループとIDの生成を確認。③ 古いイベント・再配送・再投入時の扱いを確認。",
          "badExample": "全テナントに同じグループを使い、一件の障害で全体が滞留する。",
          "goodExample": "必要な業務単位で順序を保証し、障害時の再処理も冪等にする。",
          "references": [
            {
              "label": "SQS FIFO配信ロジック",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html"
            },
            {
              "label": "SQS障害復旧",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/designing-for-outage-recovery-scenarios.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Messaging：再処理・イベント連携",
      "heading": "AWS messaging: recovery and integration",
      "checks": [
        {
          "id": "aws-msg-backlog",
          "label": "キュー滞留・Worker並列度・下流制限",
          "hint": "Workerのスケール、バッチ処理、処理遅延",
          "text": "Estimate arrival rate, effective successful processing rate, concurrency, batch size and time to drain backlog after an outage. Account for retries, skew, in-flight limits, queue retention, message age and downstream capacity. Verify scaling signals and overload behavior; distinguish approximate queue metrics from business completion and do not scale consumers beyond the downstream budget.",
          "why": "受信速度を上げてもDBが限界なら処理が進まない。キューは無限の蓄積場所ではない。",
          "how": "① 到着率・成功処理率・滞留件数を測る。② 最大並列数とDB等の予算を計算。③ 復旧後の解消時間と保持期限を比較。",
          "badExample": "滞留件数に反応してWorkerを無制限に増やし、DBを過負荷にする。",
          "goodExample": "滞留時間と処理率を監視し、下流の容量に合わせて並列数を制御する。",
          "references": [
            {
              "label": "SQS CloudWatch指標",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html"
            },
            {
              "label": "SQS Visibility Timeout",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
            }
          ]
        },
        {
          "id": "aws-msg-dlq",
          "label": "DLQ・再試行・毒メッセージ・再投入",
          "hint": "Retry、DLQ、redrive、保持期間の変更",
          "text": "Trace each failure class across producer, broker and consumer, including retry owner, backoff/jitter, attempt and age limits, DLQ permissions and retention, alerting, diagnosis, and controlled redrive. Distinguish target delivery failure from consumer processing failure. Check idempotency, ordering and capacity during replay; a DLQ is not a recovery plan by itself.",
          "why": "再試行の連鎖や永続的な失敗は負荷を増やす。DLQに入っただけでは業務は復旧しない。",
          "how": "① 失敗地点ごとに再試行主体を表にする。② DLQの権限と通知を確認。③ 原因修正・再投入・照合・再失敗時を設計。",
          "badExample": "DLQを作るが監視も再処理手順もない。",
          "goodExample": "失敗内容を調査し、修正後に限定速度で再投入して結果を照合する。",
          "references": [
            {
              "label": "SQS DLQ",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
            },
            {
              "label": "EventBridgeターゲット再試行",
              "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html"
            }
          ]
        },
        {
          "id": "aws-msg-sns",
          "label": "SNS・購読・フィルター・配信失敗",
          "hint": "SNS Topic、Subscription、ファンアウト変更",
          "text": "Trace every subscriber, filter policy and message format, including raw delivery where used. Verify topic/subscription type, protocol-specific delivery and retry policy, resource/KMS permissions, subscription DLQ and independent subscriber failures. Check filter propagation and schema compatibility; publish acceptance does not prove every subscriber accepted or processed the message.",
          "why": "一つのTopicから複数の配信先へ送れても、配信先ごとの失敗は独立する。",
          "how": "① 各購読先・フィルター・形式を列挙。② 権限・再試行・DLQを確認。③ 配信先ごとに受信と業務完了を検証。",
          "badExample": "一つの購読先の失敗を把握できず、通知漏れが発生する。",
          "goodExample": "配信先ごとの成功・失敗を観測し、必要な購読先にDLQを用意する。",
          "references": [
            {
              "label": "SNS配信再試行",
              "url": "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html"
            },
            {
              "label": "SNSフィルタリング",
              "url": "https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html"
            }
          ]
        },
        {
          "id": "aws-msg-eventbridge",
          "label": "EventBridge・ルール・Scheduler・配送契約",
          "hint": "Event Bus、Rule、Scheduler、イベントターゲット変更",
          "text": "Identify the exact EventBridge feature and source delivery contract; distinguish best-effort or durable source delivery from target invocation and consumer completion. Check event patterns, target permissions, input transformation, retry and DLQ settings, schedule timezone or flexible windows where applicable, and archive/replay scope. Verify unmatched events, duplicate or late arrivals and PutEvents per-entry failures; never assume every event source is lossless or ordered.",
          "why": "イベントが発行されてもルールに一致しなければ配送されない。ソース側とターゲット側の保証も異なる。",
          "how": "① ソース→Bus/Rule→Targetの各区間を確認。② 実イベント例でパターン一致を試す。③ 配信失敗と業務失敗の責任を分ける。",
          "badExample": "PutEventsのHTTP成功だけで全エントリが受理されたとみなす。",
          "goodExample": "各エントリの結果とターゲット配送を確認し、再試行と重複処理を設計する。",
          "references": [
            {
              "label": "AWSイベントの配信レベル",
              "url": "https://docs.aws.amazon.com/eventbridge/latest/ref/event-delivery-level.html"
            },
            {
              "label": "EventBridgeルール再試行",
              "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html"
            }
          ]
        },
        {
          "id": "aws-msg-outbox",
          "label": "DB更新とイベント発行・Outbox・再照合",
          "hint": "DBトランザクションとイベント送信の組み合わせ",
          "text": "Trace durable intent, DB commit, event publication, acknowledgement and downstream effect. Identify gaps between independent writes, duplicate publishing and consumer processing; consider transactional outbox or another evidence-backed consistency strategy. Verify relay progress, event identity, ordering, retention, reconciliation and reprocessing. Do not assume a successful DB commit and broker publish are one atomic transaction.",
          "why": "DB更新とイベント送信の間で停止すると、通知漏れや不整合が起きる。",
          "how": "① 更新・発行の各境界で停止を想定。② 未発行イベントの回収方法を確認。③ 再発行時の冪等性と順序を確認。",
          "badExample": "DBを更新後に送信するだけで、送信前の停止を回復できない。",
          "goodExample": "必要なら同一トランザクションでOutboxを保存し、配送と受信側の重複処理を検証する。",
          "references": [
            {
              "label": "Transactional Outboxパターン",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html"
            }
          ]
        }
      ]
    }
  ],
  "layer": "technology",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true
});
