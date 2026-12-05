// Detailed AWS security review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-security",
  "layer": "technology",
  "label": "AWS Security",
  "description": "IAMの実効権限、Cognito、サービス認証、KMS、Secrets Manager、公開境界と監査を深掘りする独立パック",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true,
  "groups": [
    {
      "label": "AWS Security：IAM・信頼・権限",
      "heading": "AWS security: IAM and trust",
      "checks": [
        {
          "id": "aws-sec-evaluation",
          "label": "IAMの評価順序・実効権限・明示的Deny",
          "hint": "IAMポリシー、SCP/RCP、境界、リソースポリシーの変更",
          "text": "For each relevant AWS request identify the principal or session, action, resource, request context and account boundary. Evaluate applicable identity and resource policies, explicit denies, permissions boundaries, session policies, SCPs and RCPs according to the actual principal type and service rules. Do not simplify all evaluation to an intersection: resource grants to users or sessions and special key or trust policies require their specific evaluation rules. Cite a concrete allowed or denied request and the policy statements responsible.",
          "why": "Allowが書いてあっても操作できるとは限らない。逆に、境界ポリシーだけを見て権限を制限できたと判断するのも危険。",
          "how": "① Principal・Action・Resource・Conditionを特定。② 同一/別アカウントとセッション種別を確認。③ 明示Denyと適用される各ポリシーを読む。④ 公式の評価規則で期待結果を出し、許可された環境で確かめる。",
          "badExample": "IAMポリシーにAllowがあるため、SCPの明示Denyがあっても実行可能と判断する。",
          "goodExample": "対象操作のリクエスト文脈と適用ポリシーを列挙し、許可・拒否の根拠を示す。",
          "references": [
            {
              "label": "IAMポリシー評価ロジック",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"
            },
            {
              "label": "Permissions boundaryの注意点",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html"
            },
            {
              "label": "Allow/Deny評価の詳細",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html"
            }
          ]
        },
        {
          "id": "aws-sec-trust",
          "label": "AssumeRole・信頼ポリシー・STS・OIDC",
          "hint": "GitHub Actions、サービスロール、クロスアカウント、フェデレーション",
          "text": "Trace who can obtain credentials for each changed role, separately from what the role can do. Check trust principal, AssumeRole mechanism, applicable caller permissions, account boundary, conditions, session duration and external ID or source restrictions when appropriate. For OIDC verify issuer, audience, subject and the real repository/ref/environment protection; a matching environment claim alone is not proof of branch restrictions. Review credential lifetime and emergency revocation.",
          "why": "ロールの権限を絞っても、意図しない主体が引き受けられるなら境界が壊れる。",
          "how": "① 認証元→STS→Role→AWS APIを描く。② Trust Policyと実行権限を分ける。③ OIDCのaud/subとGitHub側の環境保護を照合。④ 想定外の呼び出し元が拒否されることを確認。",
          "badExample": "任意のリポジトリから本番デプロイロールを引き受けられる。",
          "goodExample": "リポジトリ・環境を限定し、その環境を使えるブランチや承認も制御する。",
          "references": [
            {
              "label": "クロスアカウントの評価",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic-cross-account.html"
            },
            {
              "label": "IAMベストプラクティス",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
            }
          ]
        },
        {
          "id": "aws-sec-least-privilege",
          "label": "最小権限・iam:PassRole・権限昇格",
          "hint": "CDK grant、IAM管理権限、CI/CD、ECSロールの変更",
          "text": "Map changed IAM actions to required operations and supported resource types and condition keys. Check resource scope, wildcard necessity, service and environment separation, and privilege escalation paths including iam:PassRole plus service creation or modification, policy attachment and trust-policy changes. Separate task execution, task application and deployment roles. Report the concrete escalation or blocked operation rather than treating all wildcards as defects.",
          "why": "直接の管理者権限がなくても、強いロールを別のサービスに渡すなどして権限を拡大できる場合がある。",
          "how": "① 必要なAPIを列挙。② サービスの認可リファレンスでResource/Condition対応を確認。③ PassRoleの対象とサービス、ロール変更権限を追う。④ 実行ロール・デプロイロールの責務を比較。",
          "badExample": "CIに任意のRoleをPassRoleする権限と、そのRoleでタスクを起動する権限を与える。",
          "goodExample": "必要なタスクロールと実行ロールに限定し、可能な条件も使う。",
          "references": [
            {
              "label": "IAMベストプラクティス",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
            },
            {
              "label": "IAMポリシーと権限",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html"
            },
            {
              "label": "AWS Service Authorization Reference",
              "url": "https://docs.aws.amazon.com/service-authorization/latest/reference/reference.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Security：認証・認可・サービス境界",
      "heading": "AWS security: authentication and authorization",
      "checks": [
        {
          "id": "aws-sec-cognito-login",
          "label": "Cognito User Pool・Identity Pool・OAuth/OIDC",
          "hint": "ログイン、App Client、Hosted UI、フェデレーション",
          "text": "Distinguish user authentication with a user pool from obtaining AWS credentials with an identity pool when one is used. Review app client type, authorization flow, redirect/logout URI allowlists, PKCE and state/nonce where applicable, client-secret handling, MFA and account recovery according to the threat model. Check self-signup and identity linking against business requirements, and test invalid callbacks and unauthorized enrollment. Do not require a client secret in a public client.",
          "why": "ログイン成功とAWS APIへの権限付与は別。公開クライアントに秘密を埋め込んでも安全に保持できない。",
          "how": "① Web/スマホ/サーバのクライアント種別を確認。② OAuthの往復とcallbackを追う。③ App Client・PKCE・MFA・サインアップ条件を確認。④ 正常ログインだけでなく不正callbackや復旧も確認。",
          "badExample": "スマホにclient secretを埋め込み、任意のcallback先を許可する。",
          "goodExample": "公開クライアントでは秘密を前提とせず、Authorization Code + PKCEと限定されたcallbackを使う。",
          "references": [
            {
              "label": "Cognito User Poolのセキュリティ",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-security-best-practices.html"
            },
            {
              "label": "ログイン後のリソースアクセス",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/accessing-resources.html"
            }
          ]
        },
        {
          "id": "aws-sec-jwt",
          "label": "JWT・JWKS・署名・クレーム・失効",
          "hint": "JWT検証、Cognito認証ミドルウェア、キャッシュ変更",
          "text": "Trace token validation at every relevant trust boundary. Verify signature with a trusted issuer's JWKS and allowed algorithm, issuer, expiry, token_use, intended client (aud for Cognito ID tokens, client_id for access tokens) and any required audience, scopes or claims. Check JWKS key rotation/cache and failure behavior. Distinguish cryptographic validity from revocation and current permissions: offline JWT verification alone cannot detect all revoked tokens. Test expired, wrong-issuer, wrong-client, wrong-token-type and revoked/stale-permission cases as required.",
          "why": "JWTをデコードすることと、署名や利用先を検証することは違う。有効期限内でも権限の変更や失効がありうる。",
          "how": "① トークン発行元・用途・受信者を特定。② 署名とiss/exp/token_use/audまたはclient_id等を確認。③ JWKS更新時と認証失敗時の挙動を追う。④ 誤ったトークン・失効・権限変更のテストを確認。",
          "badExample": "署名と期限だけ確認して別App Clientのトークンも受け入れる。",
          "goodExample": "期待する発行元、クライアント、用途、必要な権限を検証し、失効反映の許容時間を決める。",
          "references": [
            {
              "label": "Cognito JWTの検証",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html"
            },
            {
              "label": "アクセストークン",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html"
            },
            {
              "label": "トークン失効",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/token-revocation.html"
            }
          ]
        },
        {
          "id": "aws-sec-authz",
          "label": "ユーザー認可・テナント境界・権限変更",
          "hint": "Cognitoグループ、API認可、管理者機能、テナントデータ",
          "text": "For each changed operation identify the authenticated subject, permission, target resource and tenant or ownership boundary. Trace enforcement from entry point through service and data access, including list/bulk/background paths. Check that roles, scopes or claims are mapped to actual operation and resource permissions and cannot be supplied by an untrusted caller. Assess stale permissions after changes and deny-by-default behavior. Test cross-tenant and insufficient-permission cases independently of login.",
          "why": "認証済みでも他人のデータを読んでよいわけではない。クラウドIAMはアプリの業務認可を自動で保証しない。",
          "how": "① 誰が何に何をできるかの表を作る。② APIからSQLまで境界を追う。③ 同一ユーザーでも別テナント・別操作を試す。④ 権限の更新や失効の反映を確認。",
          "badExample": "有効なCognito JWTさえあれば任意のユーザーIDの情報を読める。",
          "goodExample": "本人または対象への明示的な操作権限を検証し、一覧にもテナント条件を適用する。",
          "references": [
            {
              "label": "Cognitoアクセストークン",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html"
            },
            {
              "label": "責任共有モデル",
              "url": "https://aws.amazon.com/compliance/shared-responsibility-model/"
            }
          ]
        },
        {
          "id": "aws-sec-service-boundary",
          "label": "サービス間認証・エッジの信頼境界",
          "hint": "CloudFront/Lambda@Edge、内部ヘッダー、SigV4/mTLS、BFF",
          "text": "Trace external user identity, delegated identity and workload identity separately. Check every path to the origin or internal service, including direct/internal callers, and whether asserted identity headers are stripped or overwritten at a trusted boundary and protected against bypass. Evaluate the actual service authentication mechanism (for example SigV4 on a validating endpoint or mTLS), caller-specific authorization, credential lifecycle and TLS on each hop. A private ALB, valid user token or task role alone does not authenticate an arbitrary HTTP/gRPC caller.",
          "why": "内部ネットワークでも別サービスを信用できるとは限らない。利用者のIDと呼び出し元サービスのIDは別。",
          "how": "① 外部→エッジ→BFF→内部サービスの信頼境界を描く。② 直接経路と内部ヘッダーの偽装対策を確認。③ サービス認証の検証先と操作権限を追う。④ 許可・拒否の両方を検証する。",
          "badExample": "内部ALBだからX-User-Subを無条件に信用する。",
          "goodExample": "ヘッダーの発行経路を限定して外部入力を除去し、内部サービスでも呼び出し元と許可操作を検証する。",
          "references": [
            {
              "label": "IAMベストプラクティス",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
            },
            {
              "label": "Cognito JWTの検証",
              "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Security：鍵・秘密・データ保護・監査",
      "heading": "AWS security: data protection and audit",
      "checks": [
        {
          "id": "aws-sec-kms",
          "label": "KMS・Key Policy・Grant・暗号化コンテキスト",
          "hint": "KMSキー、暗号化設定、クロスアカウントアクセス",
          "text": "Identify which data uses which KMS key and who can administer, use, grant access to, disable or delete it. Evaluate key policy, IAM policy and grants under the service-specific rules, including cross-account access and encryption context or ViaService conditions when supported. Check key separation, rotation versus re-encryption, previous ciphertext and backup decryptability, deletion/disable risks and recovery. Do not store secrets in encryption context or assume an IAM Allow alone grants access to a key.",
          "why": "暗号化設定だけでは安全性は決まらない。キーを利用できなくなると暗号化済みデータを復元できないことがある。",
          "how": "① データ→キー→利用者・管理者を表にする。② Key Policy・IAM・Grantを確認。③ 暗号化コンテキストやサービス制約の適用可否を調べる。④ キー更新・無効化・復元時の影響を確認。",
          "badExample": "DBバックアップは保持しているが、復号に必要なKMSキーを削除する。",
          "goodExample": "バックアップの保持期間とキーのライフサイクルを合わせ、復元に必要な権限を検証する。",
          "references": [
            {
              "label": "KMSキーポリシー",
              "url": "https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html"
            },
            {
              "label": "暗号化コンテキスト",
              "url": "https://docs.aws.amazon.com/kms/latest/developerguide/encrypt_context.html"
            },
            {
              "label": "Secrets Managerの暗号化",
              "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html"
            }
          ]
        },
        {
          "id": "aws-sec-secrets",
          "label": "Secrets Manager・注入方式・ローテーション・失効",
          "hint": "DB資格情報、APIキー、ECS secrets、ローテーション",
          "text": "Trace how secret values are provisioned, retrieved, cached, injected into workloads, rotated and revoked. Identify which role reads each secret and its KMS permissions, including deployment and task execution roles where relevant. Distinguish startup-time environment injection from runtime retrieval; verify existing tasks, connection pools, retry behavior and version transitions during rotation. Check logs, build artifacts, synthesized templates and crash reports for exposure. Test successful and failed rotation and emergency revocation without exposing real values.",
          "why": "Secrets Managerの値が変わっても、起動時に受け取った環境変数は自動更新されない場合がある。",
          "how": "① 秘密の発行元→保存先→取得ロール→利用者を描く。② 起動時注入か動的取得か確認。③ ローテーション時の既存タスク・DB接続・失敗処理を追う。④ 秘密値をログなどに出さず検証する。",
          "badExample": "Secret更新だけ行い、稼働中のECSが古い値で接続し続ける。",
          "goodExample": "更新・タスク再起動または動的取得・接続再確立の手順を定める。",
          "references": [
            {
              "label": "Secrets Managerの暗号化",
              "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html"
            },
            {
              "label": "Secrets Managerのローテーション",
              "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html"
            },
            {
              "label": "ECSへのSecrets Manager注入",
              "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/secrets-envvar-secrets-manager.html"
            }
          ]
        },
        {
          "id": "aws-sec-data",
          "label": "データ保護・S3公開・リソースポリシー・TLS",
          "hint": "S3、DB、ログ、データ公開・共有・暗号化変更",
          "text": "Classify changed data by sensitivity and trace all storage and transfer paths. Check public and cross-account access, resource policies, S3 Block Public Access and ownership controls where applicable, TLS at each hop, encryption and keys, access to replicas, logs and backups, and retention/deletion requirements. Distinguish encryption, authentication and authorization; verify intended access and denied access without using real sensitive data in tests.",
          "why": "暗号化していても、正規の復号権限を持つ不適切な利用者からは読める。ログやバックアップもデータのコピー。",
          "how": "① データ分類と保存先を列挙。② Resource Policy/公開設定/暗号化/TLSを確認。③ 複製・バックアップ・ログの権限を確認。④ 必要なアクセスと禁止アクセスを検証。",
          "badExample": "S3を暗号化しているので、公開設定は確認しなくてよいと考える。",
          "goodExample": "公開を必要としないバケットは公開制御を有効にし、必要な主体だけにアクセスを許可する。",
          "references": [
            {
              "label": "S3 Block Public Access",
              "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html"
            },
            {
              "label": "KMSキーポリシー",
              "url": "https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html"
            }
          ]
        },
        {
          "id": "aws-sec-edge",
          "label": "WAF・公開API・レート制御・オリジン保護",
          "hint": "WAF、公開API、CloudFront、API Gateway、ALB変更",
          "text": "Identify the public entry points and relevant abuse scenarios. Check whether WAF, rate limits, request validation and origin access restrictions cover the actual paths and whether bypass routes remain. Verify rule scope, false positives, trusted forwarding headers, logging/redaction and behavior during high load. WAF and rate limits are defense in depth, not replacements for authentication, tenant authorization or application validation; do not require WAF without explaining the risk and requirements.",
          "why": "入口で制御しても直接オリジンに到達できれば迂回される。防御が正規ユーザーを遮断する場合もある。",
          "how": "① 入口と直接到達経路を列挙。② どの悪用をどの制御で防ぐか確認。③ 正常・異常リクエストとルールの作用を確認。④ ログに機密が残らないことを確認。",
          "badExample": "CloudFrontにWAFを付けたが、公開ALBから直接APIを呼べる。",
          "goodExample": "オリジン到達経路を制限し、業務認可を維持したうえで入口の防御を評価する。",
          "references": [
            {
              "label": "AWS WAFの仕組み",
              "url": "https://docs.aws.amazon.com/waf/latest/developerguide/how-aws-waf-works.html"
            },
            {
              "label": "CloudFrontオリジンへのヘッダー",
              "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/add-origin-custom-headers.html"
            }
          ]
        },
        {
          "id": "aws-sec-audit",
          "label": "CloudTrail・データイベント・監査・インシデント対応",
          "hint": "監査ログ、権限変更、セキュリティ検知、アラーム",
          "text": "For critical changed security operations identify the evidence needed to attribute who did what, when, to which resource, and whether it succeeded. Distinguish CloudTrail management and data events, service/access logs and business audit logs; verify coverage, retention, integrity, access control, redaction, detection and response owner. Identify revocation, containment and recovery steps and evidence gaps. Do not infer that every API or business action is recorded by default.",
          "why": "CloudTrailが有効でも必要なデータイベントやアプリ内の操作が記録されるとは限らない。ログへのアクセス自体も保護が必要。",
          "how": "① 調査したい操作を列挙。② CloudTrailのイベント種別とアプリログの対応を確認。③ 保持・閲覧権限・改ざん検知・通知先を確認。④ 許可された環境でサンプルイベントと対応手順を検証。",
          "badExample": "管理イベントの履歴だけでS3の個別オブジェクト読み取りや業務操作をすべて追えると判断する。",
          "goodExample": "必要なデータイベントや業務監査を個別に設計し、検知・封じ込め・復旧の担当を決める。",
          "references": [
            {
              "label": "CloudTrailセキュリティベストプラクティス",
              "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/best-practices-security.html"
            },
            {
              "label": "CloudTrailイベント",
              "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-events.html"
            }
          ]
        }
      ]
    }
  ]
});
