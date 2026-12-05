# AWS Networking：通信経路を自力で読む

サービス名の暗記より、通信元・通信先・経路・許可・実際の応答を分けて判断する。

## 1. まず通信を図にする

例（IPv4、公開ALB、非公開ECS、Aurora。特定プロジェクトの現行構成ではない）。

```mermaid
flowchart TD
  client[Client] -->|HTTPS 443| alb[Public ALB]
  alb -->|HTTP 8080| ecs[Private ECS task]
  ecs -->|PostgreSQL 5432| db[Private Aurora]
  ecs -->|External API HTTPS| nat[Public NAT gateway]
  nat --> igw[Internet gateway]
  igw --> api[External API]
  ecs -->|AWS API HTTPS| ep[Interface endpoint]
```

ルートテーブルは通信が通過する機器ではなく、各サブネットからの経路を決める設定。SGはリソースの通信許可、NACLはサブネットの通信許可・拒否。DNSは名前を解決する。どれも業務認可の代替ではない。

## 2. 例題：ECSからAuroraに接続できない

| 層 | 確認する証拠 |
| --- | --- |
| DNS | ECSの実行環境からAuroraのエンドポイント名を解決できるか |
| Route | 発信元サブネットの有効なルートと戻り経路 |
| SG | ECS側egressとDB側ingressがTCP 5432を許可するか |
| NACL | 両サブネットで往復通信と実際の一時ポート範囲を許可するか |
| TCP/TLS | 許可された検証環境で接続とTLSの結果を分ける |
| DB認証・業務 | 接続ユーザー、DB権限、クエリ結果 |
| 観測 | Flow Logs、Reachability Analyzer、アプリログ、DBログの時刻を照合 |

同一VPCの例では通常localルートを使う。インターネット向けのデフォルトルートを変更することがDB接続の解決になるとは限らない。既存接続と新規接続の挙動も区別する。

## 3. ルートテーブルとSG、NACLの練習

例：ECSがDBに接続（TCP 5432）。ECSのクライアントポートは例として 49152。

| 方向 | 送信元 | 宛先 | SG | NACL |
| --- | --- | --- | --- | --- |
| 往路 | ECS:49152 | DB:5432 | ECS egress / DB ingress | ECS outbound / DB inbound |
| 復路 | DB:5432 | ECS:49152 | 通常の追跡された通信なら戻り通信は許可 | DB outbound / ECS inbound |

NACLの一時ポートは実際のOS・サービス仕様を調べる。SGの許可ルールだけでは経路が成立するとは限らない。SG参照は対応するリソース・経路で利用する。

### 最長一致の練習
- 10.0.0.0/16 → local
- 0.0.0.0/0 → NAT gateway
- 10.20.0.0/16 → Transit Gateway

10.0.2.10 はlocal、10.20.1.5 はTGW、それ以外のIPv4は例のdefault routeに従う。実際には関連付け、経路の状態、同じ宛先の優先順位、戻り経路を確認する。

## 4. レビュー用の通信マトリクス

設計書やPRを読む際、必要・禁止経路を記録する。

| 発信元 | 宛先 | Protocol/Port | 経路・DNS | SG/NACL | 許可/禁止 | 証拠・未検証 |
| --- | --- | --- | --- | --- | --- | --- |
| Client | ALB | HTTPS 443 | public DNS/入口 | ALB SG | 許可 | 未記入 |
| ALB | ECS | HTTP 8080 | VPC local | ECS SG | 許可 | 未記入 |
| ECS | DB | TCP 5432 | VPC local | DB SG | 許可 | 未記入 |
| Internet | DB | TCP 5432 | 直接経路なしを確認 | DB SG | 禁止 | 未記入 |

上記は仮の構成。実際の構成から行を作り直す。通信元の認可、TLS、アプリ側の認証も別途確認する。

## 5. 証拠の段階

- CDK synth / diff: 宣言された構成と変更差分。
- Reachability Analyzer: 対応する構成の静的な到達性。実パケットは送らない。
- Flow Logs: 観測されたIPフローの記録。ACCEPTは業務成功を意味せず、記録されない通信もある。
- DNS/TCP/TLS/業務試験: 許可された環境の実通信。確認した条件に限った証拠。

レビューでAWSリソースを作成・変更・削除しない。実環境試験には事前の許可が必要。

## 6. 公式資料

- [VPCの仕組み](https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html)
- [ルートテーブル](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html)
- [Security Group](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)
- [Network ACL](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html)
- [Reachability Analyzer](https://docs.aws.amazon.com/vpc/latest/userguide/reachability-analyzer.html)
- [Flow Logs](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html)
