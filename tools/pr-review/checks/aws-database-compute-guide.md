# AWS Database × Compute：負荷の因果関係を読む

## 1. 実行基盤とDBは別々にスケールしても、負荷はつながる

```mermaid
flowchart TD
  req[利用者・イベント] --> web[ECS Web]
  req --> worker[Worker / Lambda]
  web --> pool[各プロセスの接続プール]
  worker --> pool
  pool --> proxy[RDS Proxy: client/backendの2区間]
  proxy --> db[(Aurora Writer)]
  db --> reader[Aurora Reader]
```

概念図。実際のWorker/Lambdaが同じプールを共有する意味ではない。各プロセス・実行環境のプールや接続を個別に集計する。Proxyの採用は任意。

## 2. 接続予算を計算する

仮のECSローリングデプロイ（desiredCount=3、maximumPercent=200%、各タスクmax open=100、固定Worker2台が各20、移行1台が10）：

| 構成 | 通常時 | 最大共存時 |
| --- | ---: | ---: |
| Web | 3 × 100 = 300 | 6 × 100 = 600 |
| Worker | 2 × 20 = 40 | 2 × 20 = 40 |
| 移行 | 0 | 1 × 10 = 10 |
| 合計 | 340 | 650 |

移行とデプロイが同時に動く仮定の保守的な上限。実際の順序・割合・台数・プール設定で計算し直す。上限は実接続数でもSQL同時実行数でもない。Proxy経由ならこの例はクライアント側の接続予算であり、DB側の接続予算とは別。直接接続が混在する場合はDB側にも足し込む。

### 観測値を混同しない

| 指標 | 知りたいこと |
| --- | --- |
| ClientConnections | Proxyへのクライアント接続 |
| DatabaseConnections | ProxyからDBへの接続 |
| MaxDatabaseConnectionsAllowed | Proxyが利用可能なDB接続上限 |
| DatabaseConnectionsCurrentlySessionPinned | セッションピン留め |
| DatabaseConnectionsBorrowLatency | DB接続の借用待ち |
| DB Load・CPU・待機イベント | DBが何に時間を使うか |

指標の定義、対象ディメンション、集計周期、統計値を公式資料と実環境で確認する。相関だけで原因を断定しない。DB側接続数800という観測だけでは、800件のSQLが走っている、または800セッションがピン留めされているとは言えない。

## 3. DB障害の時系列

- Writer障害前に開始したトランザクション。
- COMMIT前に失敗した場合とCOMMIT応答が失われた場合。
- エンドポイント切替・DNS・既存接続・新規接続。
- 再接続集中と再試行、重複副作用。
- 復旧後のデータ照合。

ストレージ冗長性、Writer復旧、業務の復旧は別々の証拠が必要。

## 4. DynamoDB選定の練習

| 操作 | アクセスパターン | 整合性・容量の確認 |
| --- | --- | --- |
| テナント別一覧 | PK/SKで対象を絞る | 読み取る件数、ページング、偏り |
| 状態別検索 | GSI等を検討 | GSIの遅延、書き込み負荷、ホットキー |
| 在庫更新 | 条件付き更新 | 競合時に残数が負にならないこと |
| 複数項目の原子的更新 | Transaction等 | トランザクション制約・料金・再試行 |

RDBとDynamoDBの選択は要件に基づく。NoSQLでJOINがないことだけを採用理由にしない。

## 5. Lambdaと下流制限

平常の概算：毎秒200リクエスト × 平均0.2秒 = 平均40同時実行。安定した負荷に対する概算で、瞬間ピークや上限ではない。仮に平均1秒に遅延すると同じ到着率で平均200になる。実際にはバースト、末尾遅延、再試行、スロットリング、イベントソースごとの制限も測定する。

予約同時実行とプロビジョンド同時実行を区別する。後者はそれ自体が最大同時実行を制限するものではない。DBや外部APIの予算から適切な上限と過負荷制御を決める。

## 6. 判断のための検証

| 仮説 | 切り分ける変数 | 指標 |
| --- | --- | --- |
| 接続プール設定が待ち時間を増やす | プール上限・idle設定 | 接続確立、pool wait、p99 |
| Proxyピン留めが再利用を減らす | 発行SQL・セッション状態 | pinned、backend、borrow latency |
| DB CPUが限界 | 同時実行・SQL量 | CPU、DB Load、待機 |
| スケール増加が下流を圧迫 | 最大タスク数・同時実行 | DB接続、throttling、エラー率 |

基準を先に決め、条件を揃え、未検証を残す。実AWS環境の障害試験・負荷試験・デプロイは事前承認を得る。

## 7. 公式資料

- [Aurora高可用性](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html)
- [RDS Proxy接続管理](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy-connections.html)
- [RDS Proxyピン留め](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-pinning.html)
- [DynamoDB読み取り整合性](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)
- [DynamoDBトランザクション](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transactions.html)
- [ECSローリングデプロイ](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html)
- [ECS Auto Scaling](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html)
- [Lambda同時実行](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html)
