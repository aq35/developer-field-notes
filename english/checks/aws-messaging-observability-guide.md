# AWS Messaging × Observability：非同期処理の因果関係

## 1. 何が成功したかを分ける

```mermaid
flowchart LR
  P[Producer] -->|送信| Q[SQS / Event routing]
  Q -->|受信| W[Worker]
  W -->|業務更新| D[(DB)]
  W -->|完了後に削除| Q
  Q -->|失敗を隔離| L[DLQ]
```

概念図。実際のEventBridge/SNSはSQSのような受信・削除契約ではないため、各区間の仕様を個別に確認する。送信受付、配送、受信、業務完了、削除を分けて記録する。

## 2. 停止位置を変える練習

| 停止位置 | 確認すること |
| --- | --- |
| DB commit前 | 再配送時に処理できるか |
| DB commit後・SQS削除前 | 同じ業務IDで再処理しても副作用が増えないか |
| Visibility Timeout経過 | 並行処理や再配送を扱えるか |
| DLQ投入 | 通知、原因修正、再投入、業務結果照合 |
| DB commit後・イベント発行前 | Outboxなどから未発行を回復できるか |

FIFOの送信重複排除は業務処理のexactly-onceを保証しない。

## 3. 滞留と復旧時間

例：到着80件/秒、Workerの成功処理100件/秒、滞留12,000件。到着率と成功処理率が一定なら、差の20件/秒で約600秒（10分）かかる。処理率が到着率以下なら滞留は解消しない。実際は再試行、バッチ、グループ偏り、DB制限、保持期限を確認する。近似キュー指標だけで業務完了を断定しない。

## 4. 監視を設計する

| 何を知りたいか | 観測例 |
| --- | --- |
| 入力が増えたか | 送信率・到着率 |
| 処理が遅れたか | 最古メッセージの経過時間、処理時間 |
| 失敗が増えたか | エラー、再試行、DLQ、業務失敗率 |
| 下流が限界か | DB Load、接続待ち、CPU、外部APIエラー |
| 復旧したか | 滞留解消、業務完了、データ照合 |

指標名・単位・統計・ディメンション・期間を合わせる。CloudWatch Alarmの欠損データと0を区別する。異常と正常と計測停止で通知条件を検証する。

## 5. 原因の切り分け

到着率は変わらず滞留時間が伸びた場合、Worker停止、処理時間増加、DB待機、再試行増加などの競合仮説を並べる。時系列・ログ・トレースを照合し、一つずつ条件を変えて検証する。単一の指標から原因を断定しない。実環境で障害や負荷を発生させる検証は事前承認を得る。

## 6. 公式資料
- [SQS Visibility Timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)
- [SNS配信再試行](https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html)
- [EventBridgeターゲット再試行](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html)
- [CloudWatch Alarmの欠損データ](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html)
- [CloudWatchの概念](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html)
