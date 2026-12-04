# Git・GitHubのコマンド

作業対象のリポジトリで実行する。変更を加えるコマンドには、確認や差し替えが必要な箇所を添えた。

## 作業を始める前に確認する

```sh
git status -sb
git remote -v
git fetch origin
git log -5 --oneline origin/main
```

`git status -sb` でブランチと手元の差分、`git remote -v` で操作対象を確認する。

## 差分を確認してコミットする

```sh
git diff
git diff --cached
git diff --cached --check
```

対象ファイルを選んでステージしたら、次のメッセージを変更内容に合わせて書き換えてコミットする。

```sh
git commit -m '変更内容を一行で書く'
```

## 作業ブランチを送ってドラフトPRを作る

`git status -sb` で、今いるのが公開してよい作業ブランチか確認する。PRのbaseが `main` 以外なら指定を変える。

```sh
git push -u origin HEAD && gh pr create --base main --draft --fill
```

## PRの差分とCIを確認する

PRの作業ブランチで実行する。ほかのPRを見る場合は、各コマンドの後ろにPR番号かURLを付ける。

```sh
gh pr view
gh pr diff
gh pr checks
```

チェックが完了するまで待つ。

```sh
gh pr checks --watch
```

失敗した実行のログだけを読む。最初のコマンドでIDを確認してから、2行目の `RUN_ID` を差し替える。

```sh
gh run list --branch "$(git branch --show-current)" --limit 5
gh run view RUN_ID --log-failed
```

## 公開リポジトリと公開範囲を確認する

```sh
gh repo list aq35 --visibility public --limit 1000
gh repo view --json nameWithOwner,visibility,url
```

## リポジトリを改名する前に参照を探す

現在のリポジトリ名を取得し、Goのモジュールパス、CIやAWSの認証条件などに残っている参照を探す。

```sh
repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner) &&
  git grep -n -F -- "$repo"
```

`git grep` が確認するのはGitで追跡中のファイル。AWSにデプロイ済みのIAMロールなど、外部サービスの設定は別途確認する。[実際の改名記録](../decisions/repository-rename.md)。
