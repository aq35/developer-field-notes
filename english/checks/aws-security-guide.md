# AWS Security：誰が何をできるかを自力で判断する

ネットワーク上の到達性、認証、認可、暗号化、監査は別の保証。どれか一つが成功しても、残りが成功したことにはならない。

## 1. まず主体を分ける

```mermaid
flowchart TD
  user[利用者] -->|ログイン| cognito[Cognito User Pool]
  cognito -->|JWT| user
  user -->|JWT| edge[公開API / エッジ]
  edge -->|検証済み利用者の情報・サービス認証| svc[業務サービス]
  svc -->|タスクロールの一時資格情報| api[AWS API]
  svc -->|DB資格情報・DB権限| db[(DB)]
  ci[CI / GitHub Actions] -->|OIDC / STS| role[デプロイロール]
  role -->|許可されたAWS API| deploy[デプロイ先]
```

概念図であり特定プロジェクトの現行構成ではない。サービス間認証は受信側が検証する方式を別途設計する。

| 主体 | 認証・証明 | 認可 |
| --- | --- | --- |
| 利用者 | Cognito JWTなど | 対象・操作・テナントの業務権限 |
| 業務サービス | 検証可能なサービス資格情報など | サービスごとの呼び出し許可 |
| AWS APIを呼ぶアプリ | IAMロールの一時資格情報 | IAM・リソースポリシー等 |
| CI | OIDC/STS | デプロイ先・操作・ロールの範囲 |

## 2. IAMの読み方

1. 誰が（Principal）どの操作（Action）を、何に（Resource）、どの条件（Condition）で実行するか書く。
2. Roleを引き受けられる条件（Trust Policy）と、引き受けた後の権限（Permissions Policy）を別に読む。
3. リソースポリシー、Permissions Boundary、Session Policy、SCP/RCP等の適用有無を確認する。
4. 明示的Denyがあるか確認し、主体の種別・アカウント境界に対応する評価規則で判断する。

一般化した図式だけで全ポリシーの評価を説明しない。リソースポリシーが直接ユーザーやセッションに許可する場合、KMSキー・ロール信頼ポリシーなどには固有の規則がある。

### 例題

| ケース | 判断 |
| --- | --- |
| IAM Allow + 適用されるSCPの明示Deny | 拒否 |
| RoleにS3読み取り権限がある | それだけでは誰がRoleを引き受けられるか不明 |
| GitHub OIDCのsubが特定Environmentに限定されている | GitHub側のEnvironment保護も調べる。subだけでは許可ブランチを断定できない |
| iam:PassRoleを任意Roleに付与 | 渡したRoleを使えるサービス操作権限と合わせて権限昇格の可能性を確認 |

## 3. Cognitoと業務認可の読み方

User Poolはユーザー認証・トークン発行、Identity Poolは設定に応じてAWS一時資格情報を取得する仕組み。User PoolのJWTはAWSのIAM権限そのものではない。

JWTはデコードできるだけでは信頼できない。署名、issuer、期限、token_use、Cognito ID tokenのaud / access tokenのclient_id、必要な対象・scopeを検証する。利用目的に合うトークンを使う。JWKS更新と検証失敗時の動作も確認する。

有効なJWTでも、他人のプロフィール取得や記帳の承認ができてよいとは限らない。操作・対象・テナントごとに認可する。署名と期限だけのオフライン検証では、失効済みトークンをすべて検出できるわけではない。権限変更が反映されるまでの許容時間を定める。

## 4. KMSとSecrets Manager

KMSはキーの利用権限と暗号化操作を制御する。Secrets Managerは秘密の保管・取得・更新を支援する。両者は別の責務。

```mermaid
flowchart LR
  app[Application / Task role] -->|GetSecretValue| sm[Secrets Manager]
  sm -->|必要な暗号化・復号操作| key[KMS key]
  app -->|取得した資格情報で接続| db[(DB)]
```

秘密の取得権限、KMSキーの利用権限、DB接続権限を個別に確認する。ローテーションと再暗号化は別。ECSの起動時注入では値更新後も既存タスクの環境変数は自動更新されない。ローテーション、既存接続、新規接続、復旧を区別する。実際の秘密値はレビュー文書やログに残さない。

## 5. レビュー用の権限マトリクス

| 主体 | 操作 | 対象 | 許可/拒否 | 根拠 | 検証 |
| --- | --- | --- | --- | --- | --- |
| 利用者A | プロフィール参照 | A自身 | 許可 | 業務認可 | 未記入 |
| 利用者A | プロフィール参照 | 別テナントB | 拒否 | 所有者/テナント条件 | 未記入 |
| CIロールA | ECR PutImage | Service A | 許可 | Trust + Permissions | 未記入 |
| CIロールA | ECR PutImage | Service B | 拒否 | 実効権限 | 未記入 |
| タスクロール | GetSecretValue | 必要なSecret | 許可 | IAM/Resource/Key Policy等 | 未記入 |

実際の構成・ポリシー・要件で置き換える。アクセス可能性の静的評価、テスト、実環境の証拠は分けて記録する。

## 6. 監査・インシデント対応

CloudTrailの管理イベント、データイベント、サービスログ、アプリケーションの業務監査を区別する。必要な操作を追跡できるよう、主体・操作・対象・時刻・結果を記録する。記録範囲・保存期間・閲覧権限・改ざん対策を確認する。漏洩時の資格情報失効、遮断、復旧の担当を決める。

## 7. 公式資料

- [IAMポリシー評価](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)
- [Cognito JWT検証](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html)
- [トークン失効](https://docs.aws.amazon.com/cognito/latest/developerguide/token-revocation.html)
- [KMSキーポリシー](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
- [Secrets Managerローテーション](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html)
- [CloudTrailセキュリティ](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/best-practices-security.html)
