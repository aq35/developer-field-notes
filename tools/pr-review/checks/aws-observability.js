// AWS service-specific review and learning pack.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "aws-observability",
  "label": "AWS Observability",
  "description": "CloudWatch・ログ・トレース・アラーム・原因調査・復旧の証拠を確認",
  "groups": [
    {
      "label": "AWS Observability：指標・アラーム・ログ",
      "heading": "AWS observability: signals and alarms",
      "checks": [
        {
          "id": "aws-obs-signals",
          "label": "SLI・SLO・RED・業務完了率",
          "hint": "監視設計・可用性目標・業務フロー変更",
          "text": "Map user-visible and business outcomes to measurable service indicators, including rate, errors, duration and relevant saturation. Define numerator, denominator, eligible requests, target and time window, distinguishing accepted requests from completed work. Include asynchronous completion and missing signals; do not use CPU or availability of a component alone as proof of business health.",
          "why": "CPUが正常でも処理失敗や未完了の業務が増えることがある。",
          "how": "① 業務の成功条件を定義。② どの計測値で分子・分母を得るか確認。③ 失敗・遅延・未完了を別々に追う。",
          "badExample": "CPUだけ監視し、ジョブ完了率の低下を検出できない。",
          "goodExample": "応答エラー率・p95・業務完了率と下流指標を対応させる。",
          "references": [
            {
              "label": "Well-Architected 運用上の優秀性",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/operational-excellence.html"
            }
          ]
        },
        {
          "id": "aws-obs-metrics",
          "label": "CloudWatch Metrics・Dimension・統計・周期",
          "hint": "CloudWatch指標、Dashboard、カスタムメトリクス変更",
          "text": "For each metric verify its definition, namespace, dimensions, unit, statistic, period, aggregation and publication delay. Choose a statistic matching the question, distinguish gauges from counts/rates and latency distributions, and avoid averaging percentiles or comparing mismatched periods. Check missing versus zero, cardinality/cost and service-specific metric scope; require matching dimensions when correlating components.",
          "why": "同じ名前でも統計・集計周期・対象が違えば比較できない。平均値では一部の遅延を隠すことがある。",
          "how": "① 指標名・Dimension・単位・Statisticを表にする。② 同じ時間軸で比較。③ 欠損と0、平均とパーセンタイルを区別。",
          "badExample": "別タスクのp99を平均し、全リクエストのp99とみなす。",
          "goodExample": "必要な集計対象の分布を計測し、期間・対象・単位を明記する。",
          "references": [
            {
              "label": "CloudWatchの概念",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html"
            }
          ]
        },
        {
          "id": "aws-obs-alarms",
          "label": "CloudWatch Alarm・M/N・欠損・通知",
          "hint": "Alarm閾値、評価期間、通知先、複合Alarm変更",
          "text": "For each actionable alarm identify the failure, metric/statistic/dimensions, threshold, period, evaluation periods and datapoints to alarm, missing-data treatment, low-sample behavior where relevant, and state-transition actions. Verify notification delivery and an owned runbook, using scenarios for sustained breach, short spike, no traffic and telemetry loss. Avoid assuming INSUFFICIENT_DATA means healthy.",
          "why": "欠損の扱い次第で監視停止を正常と誤認する。通知しても対応者がいなければ復旧しない。",
          "how": "① 何を検知したいか決める。② 閾値・M/N・欠損の意味を確認。③ 正常・異常・計測停止を試す。④ 通知と担当を確認。",
          "badExample": "メトリクスの送信停止を正常と扱い、本番停止に気づかない。",
          "goodExample": "指標の発行特性に合わせ欠損時の挙動を定め、通知経路を試験する。",
          "references": [
            {
              "label": "CloudWatch Alarmの欠損データ",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html"
            },
            {
              "label": "CloudWatch Alarm",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html"
            }
          ]
        },
        {
          "id": "aws-obs-logs",
          "label": "CloudWatch Logs・構造化ログ・保持・費用",
          "hint": "ログ出力、Log Group、Logs Insights、ログ保持変更",
          "text": "Check structured log fields and correlation identifiers, severity, event time, ingestion lag, retention, access and sensitive-data redaction. Ensure failure evidence exists without secrets or unnecessary personal data. Verify Logs Insights queries against representative records, and estimate ingestion, storage and scan costs; distinguish absence of a log record from absence of the event.",
          "why": "ログがあっても識別子や時刻がなければ一連の処理を追えない。過剰な出力は費用と漏洩リスクになる。",
          "how": "① 必要な調査質問からログ項目を選ぶ。② request/event IDと結果を確認。③ 保存期間・閲覧権限・量を確認。④ サンプルでクエリを試す。",
          "badExample": "全リクエスト本文とトークンを保存する。",
          "goodExample": "必要な相関ID・状態・エラー分類だけを記録し機密値を除く。",
          "references": [
            {
              "label": "CloudWatch Logs",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html"
            },
            {
              "label": "Logs Insights",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html"
            }
          ]
        }
      ]
    },
    {
      "label": "AWS Observability：トレース・障害調査・復旧",
      "heading": "AWS observability: diagnosis and recovery",
      "checks": [
        {
          "id": "aws-obs-traces",
          "label": "分散トレース・OpenTelemetry・X-Ray・サンプリング",
          "hint": "サービス間呼び出し・トレース基盤変更",
          "text": "Trace context propagation across synchronous and asynchronous boundaries, span timing, correlation with logs and metrics, and sampling/export behavior. Verify that missing spans, sampled traces and clock skew do not distort conclusions. Check sensitive attributes, cardinality and costs. Use supported instrumentation for the chosen runtime and distinguish trace visibility from complete audit coverage.",
          "why": "個々のサービスの遅延だけではどこで待っているか分からない。サンプリングしたトレースは全リクエストの監査ではない。",
          "how": "① 入口からDB/外部APIまでspanを対応付ける。② contextの伝播と非同期の相関を確認。③ samplingと欠損を確認。④ ログ・指標と照合。",
          "badExample": "一部のトレースだけで全ての遅延原因を断定する。",
          "goodExample": "代表的なトレースと全体メトリクスを合わせて仮説を検証する。",
          "references": [
            {
              "label": "X-RayとOpenTelemetry",
              "url": "https://docs.aws.amazon.com/xray/latest/devguide/xray-services-adot.html"
            },
            {
              "label": "X-Rayサンプリング",
              "url": "https://docs.aws.amazon.com/xray/latest/devguide/xray-console-sampling.html"
            }
          ]
        },
        {
          "id": "aws-obs-causality",
          "label": "ボトルネック・因果関係・障害調査",
          "hint": "性能低下、DB接続、ECSスケール、タイムアウト調査",
          "text": "Build a timeline from comparable metrics and logs around the changed behavior. Separate demand, concurrency, queueing, downstream latency, errors and resource saturation; identify competing hypotheses and distinguish leading signals from symptoms. Check deployment/config changes and measurement limits. Require controlled comparisons or corroborating evidence before asserting causation.",
          "why": "相関は原因の証明ではない。DB負荷が上がったのか、待ち時間が増えて接続が積み上がったのかを分ける。",
          "how": "① 同一時間帯・対象で指標を並べる。② 仮説ごとの予想を立てる。③ 変数を一つずつ変え比較。④ 反証と未検証を残す。",
          "badExample": "DB接続数が増えたのでSQL CPUが原因と断定する。",
          "goodExample": "DB Load、待機、接続、Proxy借用待ち、要求率とタスク数を比較する。",
          "references": [
            {
              "label": "RDS Proxy指標",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/rds-proxy.monitoring.html"
            },
            {
              "label": "CloudWatchの概念",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html"
            }
          ]
        },
        {
          "id": "aws-obs-response",
          "label": "障害対応・Runbook・復旧確認",
          "hint": "アラーム、運用設計、障害対応手順変更",
          "text": "Connect detection to triage, containment, recovery and verification. Identify owner, escalation, permissions, safe actions, rollback criteria and business reconciliation. Check runbook freshness and exercises, including telemetry failure, false positives and recovery from dependencies. Distinguish alarm recovery from workload and business recovery; do not execute production changes without approval.",
          "why": "アラームが消えても失敗した業務や滞留した処理が残る場合がある。",
          "how": "① 通知→担当→初動→復旧の流れを確認。② 停止・再処理・復旧の判断条件を決める。③ 業務結果とデータを照合。",
          "badExample": "CPUが下がったので障害終了と判断し、未処理ジョブを放置する。",
          "goodExample": "業務完了率と滞留の解消、整合性確認を復旧条件にする。",
          "references": [
            {
              "label": "Well-Architected Reliability",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html"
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
