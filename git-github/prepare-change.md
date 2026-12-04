# 作業を始めたい／差分を確認してコミットしたい

作業対象のリポジトリで、ブランチ・手元の変更・接続先を確認する。

```sh
git status -sb
git remote -v
git fetch origin
git log -5 --oneline origin/main
```

コミット前に、作業中の差分とステージ済みの差分を見比べる。

```sh
git diff
git diff --cached
git diff --cached --check
```

`git diff --cached` に今回の変更だけが入っていれば、メッセージを書き換えてコミットする。

```sh
git commit -m '変更内容を一行で書く'
```
