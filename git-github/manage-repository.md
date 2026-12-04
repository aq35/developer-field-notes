# 公開リポジトリを一覧にしたい／改名前に影響を確認したい

自分の公開リポジトリを一覧にし、作業中のリポジトリの公開範囲とURLを確認する。

```sh
owner=$(gh api user --jq .login) &&
  gh repo list "$owner" --visibility public --limit 1000
gh repo view --json nameWithOwner,visibility,url
```

改名する前には、現在の名前をGoのモジュールパスやCI設定などが参照していないか調べる。

```sh
repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner) &&
  git grep -n -F -- "$repo"
```

`git grep` の対象はGitで追跡中のファイル。AWSにデプロイ済みのIAMロールなど、外部の設定も別途確認する。[実際の改名記録](../decisions/repository-rename.md)。
