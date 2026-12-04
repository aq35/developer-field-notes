# Git・GitHubのコマンド

| やりたいこと | コマンド |
| --- | --- |
| 作業中のブランチと変更を確認する | `git status -sb` |
| コミットに入る差分を確認する | `git diff --cached` |
| 接続先のリポジトリを確認する | `git remote -v` |
| PRのCI結果を確認する | `gh pr checks 30 --repo OWNER/REPO` |
| リポジトリ名と公開範囲を確認する | `gh repo view OWNER/REPO --json nameWithOwner,visibility` |

次に追記するときは、コマンドに加えて「どの出力を見て判断したか」を残す。
