// Detailed AWS networking review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-networking",
  "layer": "technology",
  "label": "AWS Networking",
  "description": "VPC・ルート・SG/NACL・出口・DNS・障害調査を通信経路から深く確認する（AWS・CDKとは独立）",
  "defaultEnabled": false,
  "requireDetails": true,
  "requireReferences": true,
  "groups": [
    {
      "label": "AWS Networking：アドレス・経路・通信制御",
      "heading": "AWS networking: addressing, routing and traffic controls",
      "checks": [
        {
          "id": "aws-net-cidr",
          "label": "VPC・CIDR・サブネットのIP予算",
          "hint": "VPC、サブネットの追加・拡張、ECS/ENIの増加",
          "text": "Check whether VPC and subnet CIDRs overlap with connected networks and whether each affected subnet has enough usable addresses for peak tasks, load balancer nodes, endpoint ENIs, failover and deployment overlap. Account for AWS-reserved addresses and service-specific requirements. Check actual subnet free addresses and quotas where available.",
          "why": "VPC全体に空きがあっても、特定AZのサブネットのIPが枯渇するとタスクを増やせない。",
          "how": "① VPC/CIDR/AZごとのサブネットを一覧化。② 既存の割当と予約分を引く。③ デプロイ時・障害時・Endpoint追加時のENIを見積もる。④ 接続先CIDRとの重複を確認。",
          "badExample": "ECSのCPU上限だけ確認し、タスクのENI用IPが足りず起動できない。",
          "goodExample": "AZごとに利用可能IPと最大必要数を計算し、監視と拡張余地を確保する。",
          "references": [
            {
              "label": "VPCとサブネット",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html"
            },
            {
              "label": "ALBのサブネット要件",
              "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html"
            }
          ]
        },
        {
          "id": "aws-net-subnets",
          "label": "Public・Private・IsolatedとIGW",
          "hint": "サブネットの選択、public IP、Internet Gateway",
          "text": "Classify subnets by their effective routes, not names or CDK labels. For each workload check IPv4/IPv6 addressing, IGW attachment, public IP assignment, inbound paths and egress needs. Verify that direct internet access is intentional and that isolated workloads have all required private paths. A public subnet does not by itself make every resource internet-accessible.",
          "why": "Public/Privateの名前だけでは通信の可否が決まらない。ルート・アドレス・通信制御の組み合わせで判断する。",
          "how": "① 実際のサブネットと関連ルートを確認。② IGWとpublic IPv4/IPv6の有無を確認。③ SG/NACLと入口を追う。④ Private/Isolatedから必要な依存先に到達できるか確認。",
          "badExample": "Privateという名前のサブネットを信頼し、IGWルートやpublic IPを調べない。",
          "goodExample": "外部入口だけ公開し、アプリとDBの通信経路を要件別に確認する。",
          "references": [
            {
              "label": "VPCの仕組み",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html"
            },
            {
              "label": "Internet Gateway",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html"
            }
          ]
        },
        {
          "id": "aws-net-routes",
          "label": "Route Table・関連付け・最長一致・戻り経路",
          "hint": "ルートテーブル、関連付け、NAT/IGW/Peering/TGW変更",
          "text": "For each required or forbidden path, find the source subnet's effective route table (explicit association or main table), the destination prefix and the selected next hop using longest-prefix matching and AWS route priority rules. Check target health or blackhole state, reverse routes and routing across gateways. Verify both address families and do not confuse a route with permission to connect.",
          "why": "同じVPCでもサブネットごとに経路が違う。より具体的な宛先のルートが優先され、戻り経路がなければ通信できない。",
          "how": "① 宛先IPを特定。② 発信元のルートテーブル関連付けを確認。③ 宛先に一致するルートの優先順位とターゲットを追う。④ 返信側も同様に確認。⑤ SG/NACLは別に評価。",
          "badExample": "0.0.0.0/0がNATを向くので全通信がNATを通ると考え、より具体的なルートを見落とす。",
          "goodExample": "送信元・宛先・選択ルート・次ホップ・戻り経路を表で記録する。",
          "references": [
            {
              "label": "ルートテーブル",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html"
            },
            {
              "label": "サブネットのルートテーブル",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/subnet-route-tables.html"
            },
            {
              "label": "ルーティング例",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/route-table-options.html"
            }
          ]
        },
        {
          "id": "aws-net-sg",
          "label": "Security Group・許可ルール・ステートフル",
          "hint": "Security Groupの作成、ingress/egress、通信ポート変更",
          "text": "Inspect effective security groups attached to each relevant network interface or supported resource, including all groups' combined allow rules. Check initiator egress and receiver ingress by protocol, port and source/destination; account for stateful response traffic and supported SG references. Flag unintended paths, overly broad permissions with concrete exposure, and blocked required paths. Do not treat a security group as application authorization or assume it filters every kind of traffic.",
          "why": "SGは許可ルールの集合で、通常の追跡された通信では返信を個別に許可する必要がない。複数SGは許可の和になる。",
          "how": "① 発信元→受信先・ポートの一覧を作る。② ENIなどの実際のSGをすべて確認。③ 発信元egress・受信先ingressを確認。④ 必要ならSG参照を使い、許可・拒否経路を検証。",
          "badExample": "DBの5432をVPC全体に許可し、無関係なサービスからも到達できる。",
          "goodExample": "DBに必要なサービスのSGだけを許可し、DB認証・業務認可も別に維持する。",
          "references": [
            {
              "label": "Security Group",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html"
            },
            {
              "label": "Security Groupルール",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html"
            }
          ]
        },
        {
          "id": "aws-net-nacl",
          "label": "Network ACL・順序・往復・一時ポート",
          "hint": "サブネットNACL、拒否ルール、通信制御変更",
          "text": "Inspect the network ACL actually associated with each affected subnet. Evaluate ordered rules (first matching rule), allow/deny behavior and both inbound and outbound directions for request and response, including client ephemeral ports where applicable. Check IPv4 and IPv6 separately; use the actual client/service port ranges and do not require a custom NACL if the existing controls meet the requirements.",
          "why": "NACLはステートレスで、SGと違い返信側のルールも必要。小さい番号の一致ルールが優先される。",
          "how": "① サブネットごとのNACLを確認。② 往路と復路を別に記載。③ ルール番号順に評価。④ クライアントの一時ポート範囲を確認。",
          "badExample": "HTTPSの受信だけを許可し、応答先の一時ポートを拒否してタイムアウトする。",
          "goodExample": "必要な往復通信をルール番号・ポート範囲で確認し、不要な経路は閉じる。",
          "references": [
            {
              "label": "Network ACL",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html"
            },
            {
              "label": "SGとNACLの違い",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/infrastructure-security.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Networking：接続・入口・名前解決",
      "heading": "AWS networking: connectivity, load balancing and DNS",
      "checks": [
        {
          "id": "aws-net-nat",
          "label": "NAT Gateway・出口経路・障害・費用",
          "hint": "NAT、外部API、ECSのイメージ取得、出口の変更",
          "text": "Trace private workloads' outbound paths and confirm that public NAT gateways have the required IGW route and address configuration. Distinguish public/private NAT, supported zonal or regional modes, and actual failure dependencies. Check connection/port capacity for concentrated destinations, cross-AZ traffic, hourly and processing charges, and endpoint alternatives. Do not assume NAT permits unsolicited inbound connections or supports native IPv6 egress.",
          "why": "出口が失われると外部APIだけでなくタスク起動時の依存先にも影響する。AZ依存や固定費・従量費も構成で変わる。",
          "how": "① 外部依存を列挙。② サブネット→NAT→出口の経路とNAT方式を確認。③ 障害時の影響と接続数を確認。④ Endpoint代替と料金を比較。",
          "badExample": "複数AZのアプリが同じゾーンのNATに依存することを無視する。",
          "goodExample": "可用性要件に応じて出口方式を選び、障害時の到達性と費用を明示する。",
          "references": [
            {
              "label": "NAT Gateway",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html"
            },
            {
              "label": "NAT Gatewayの基本",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-basics.html"
            }
          ]
        },
        {
          "id": "aws-net-endpoints",
          "label": "VPC Endpoint・PrivateLink・サービスアクセス",
          "hint": "Endpoint追加、NAT削除、ECR/S3/Secrets/Logsアクセス",
          "text": "Identify every AWS API and data path needed by the changed workload, including startup and image or artifact download dependencies. For each endpoint verify supported endpoint type and Region, gateway route-table association or interface ENI/subnets/SG, private DNS, endpoint policy and IAM/resource policy. Compare actual routing, availability and cost with NAT; endpoint creation alone does not prove the SDK uses it or has authorization.",
          "why": "Gateway型とInterface型では通信経路が違う。EndpointがあってもDNSやIAMの設定不足で接続できない。",
          "how": "① APIごとに必要なEndpointを調べる。② Gatewayならルート、InterfaceならENI/SG/DNSを確認。③ IAMとEndpointポリシーを確認。④ 実環境で利用経路を検証。",
          "badExample": "NATを削除し、ECR関連やログ送信などの起動時依存先が不足する。",
          "goodExample": "起動・通常処理・更新に必要な通信を一覧化し、Endpoint経由で動作することを確認する。",
          "references": [
            {
              "label": "PrivateLinkの概念",
              "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html"
            },
            {
              "label": "Interface Endpoint",
              "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/interface-endpoints.html"
            },
            {
              "label": "AWSサービスへのプライベートアクセス",
              "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html"
            }
          ]
        },
        {
          "id": "aws-net-lb",
          "label": "ALB・NLB・リスナー・ターゲット・ヘルスチェック",
          "hint": "Load Balancer、リスナー、ターゲットグループ変更",
          "text": "Trace client-to-load-balancer and load-balancer-to-target as separate paths. Verify scheme, protocol/layer, listener rules, target type and registration, port, security rules, TLS termination, health checks, deregistration and AZ behavior. Check service-specific client IP preservation and fail-open behavior when relevant. Test both normal requests and unhealthy target behavior; a passing health check is not proof of business readiness.",
          "why": "ALBとNLBの通信方式や送信元IPの扱いは異なる。入口が生きていてもターゲットが不健康なら業務が停止する。",
          "how": "① 入口→リスナー→ルール→ターゲットを追う。② SG/NACL・ポート・TLSを両区間で確認。③ health checkと実際の業務処理を区別。④ 切替時の挙動を確認。",
          "badExample": "ALBのリスナー443は正しいが、ターゲットのポートやSGが合わず502/503になる。",
          "goodExample": "必要ポートとヘルスチェックを一致させ、ターゲットの正常・異常・入れ替えを検証する。",
          "references": [
            {
              "label": "ALB",
              "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html"
            },
            {
              "label": "ALBのSG",
              "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-update-security-groups.html"
            },
            {
              "label": "NLBターゲット",
              "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-target-groups.html"
            }
          ]
        },
        {
          "id": "aws-net-dns",
          "label": "Route 53・名前解決・Private Hosted Zone",
          "hint": "DNS、Hosted Zone、Resolver、内部サービスURL変更",
          "text": "Resolve each changed hostname from the actual caller's network. Verify hosted zone association, public/private DNS split, record type, resolver rules, VPC DNS attributes, TTL and application DNS caching. Check behavior during cutover or failover and TLS hostname validity. Distinguish DNS resolution from network reachability and authentication; do not assume private zones propagate across connected VPCs.",
          "why": "IPへの通信が可能でも名前が解決できないことがある。同じ名前でもVPC内外で違う応答になることがある。",
          "how": "① 呼び出し元ごとに名前と期待IP/エンドポイントを記録。② Hosted Zoneの関連付け・Resolverルールを確認。③ 許可された環境で名前解決とTCP/TLSを別々に試す。④ TTLと切替時のキャッシュを確認。",
          "badExample": "VPC Aに関連付けたPrivate Hosted ZoneをPeering先Bでも自動的に解決できると思う。",
          "goodExample": "各VPCの名前解決と通信経路を個別に構成・確認する。",
          "references": [
            {
              "label": "VPC Resolver",
              "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver.html"
            },
            {
              "label": "Private Hosted Zoneの注意点",
              "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/hosted-zone-private-considerations.html"
            },
            {
              "label": "Amazon DNS",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/AmazonDNS-concepts.html"
            }
          ]
        },
        {
          "id": "aws-net-ipv6",
          "label": "IPv4・IPv6・デュアルスタックの経路と制御",
          "hint": "IPv6有効化、dualstack、DNS AAAA、出口変更",
          "text": "Trace IPv4 and IPv6 independently across addressing, DNS records, route tables, SG/NACL and service support. Verify the intended IPv6 internet gateway or egress-only gateway and distinguish native IPv6 from DNS64/NAT64. Check that a newly reachable address family does not bypass access controls or monitoring, and that clients can use or fall back between supported families.",
          "why": "IPv4だけ閉じてもIPv6が開いている場合がある。IPv4のNATとIPv6の出口方式は同じではない。",
          "how": "① A/AAAAと各経路を確認。② 0.0.0.0/0と::/0の意味を分ける。③ SG/NACL・サービス対応を両方確認。④ クライアントの到達性を検証。",
          "badExample": "IPv4のルールだけ変更し、IPv6経由の公開経路を見落とす。",
          "goodExample": "IPv4とIPv6それぞれの許可・拒否経路を検証する。",
          "references": [
            {
              "label": "IPv6の追加",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-migrate-ipv6-add.html"
            },
            {
              "label": "Egress-only Internet Gateway",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/egress-only-internet-gateway.html"
            },
            {
              "label": "NAT Gatewayの基本",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-basics.html"
            }
          ]
        },
        {
          "id": "aws-net-interconnect",
          "label": "VPC間・オンプレ接続・Peering・Transit Gateway",
          "hint": "複数VPC、アカウント、VPN、TGWの接続変更",
          "text": "Identify allowed network pairs and trace forward and reverse routes across peering, transit gateway or hybrid attachments. Check CIDR overlap, route-table association and propagation, segmentation, DNS and supported transitivity; ordinary VPC peering is not transitive. Check asymmetric routing through stateful appliances, shared failure dependencies and cross-network cost where relevant.",
          "why": "VPC間を接続しただけでは通信可能とは限らない。共有経路で意図しない環境間通信が生まれることもある。",
          "how": "① 許可するVPCの組み合わせを表にする。② CIDR、各側のルートとTGW関連付け・伝播を確認。③ DNSと認可を別に検証。④ 禁止された組み合わせも確認。",
          "badExample": "A-BとB-CのPeeringだけでA-Cも到達できると判断する。",
          "goodExample": "許可する通信の組み合わせを設計し、経路と制御を往復で確認する。",
          "references": [
            {
              "label": "ルーティング例",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/route-table-options.html"
            },
            {
              "label": "VPCの仕組み",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Networking：疎通確認・障害調査",
      "heading": "AWS networking: connectivity evidence and troubleshooting",
      "checks": [
        {
          "id": "aws-net-diagnosis",
          "label": "ネットワーク障害調査・Flow Logs・Reachability Analyzer",
          "hint": "接続できない、タイムアウト、疎通検証、監視追加",
          "text": "Separate DNS failure, route/reachability failure, TCP connection failure, TLS/authentication failure, and application or target errors. Use the actual caller, destination, port and time window; inspect relevant Flow Logs, Reachability Analyzer, target health and application logs where authorized. Explain evidence limits: configuration analysis does not send traffic, ACCEPT does not prove application success, and missing log records do not prove absence of traffic. Check logging scope, retention and cost.",
          "why": "タイムアウトだけでSGが原因とは断定できない。静的到達性・通信記録・アプリの応答は別の証拠。",
          "how": "① 名前解決→TCP→TLS→HTTP/業務応答の順に切り分ける。② Reachability Analyzerで対応経路の構成を確認。③ Flow Logsと時刻・ENI・ポートを照合。④ 必要な実通信試験を許可された環境で行う。",
          "badExample": "Flow LogsがACCEPTなのでアプリの認証も成功したと判断する。",
          "goodExample": "到達性、通信記録、TLS、業務応答を別々に記録し、原因を根拠とともに絞る。",
          "references": [
            {
              "label": "VPC監視",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/monitoring.html"
            },
            {
              "label": "Flow Logsの記録",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html"
            },
            {
              "label": "Reachability Analyzer",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/reachability-analyzer.html"
            }
          ]
        }
      ]
    }
  ]
});
