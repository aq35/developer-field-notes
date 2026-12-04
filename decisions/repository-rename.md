# リポジトリ改名前にAWS認証を確認した理由

GitHubのリポジトリ名を `robot-action-platform` に変えたかった。CDKの設定では、ActionsからAWSに接続するロールがリポジトリ名を照合していた。旧名を信頼するロールが稼働していれば、改名後に認証が失敗する可能性があった。

設定コードと確認可能なAWSアカウントを照合したところ、旧名を信頼する稼働中のロールは見つからなかった。そこでGitHubを改名し、CDKの既定値とリンク生成先を更新した。PRのCIが通ったことを確認してマージした。

次に同じ変更をするときは、既存ロールが見つかった場合、改名前後の信頼設定と切り戻しを先に計画する。

PRに使える英語の例

```text
Update the GitHub OIDC repository default and documentation links. All checks passed.
```
