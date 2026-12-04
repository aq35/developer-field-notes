# 作業途中の変更をPRで共有したい

作業ブランチで `git status -sb` を実行し、送るブランチを確認する。取り込み先が `main` 以外なら `--base` を変更する。

```sh
git push -u origin HEAD && gh pr create --base main --draft --fill
```

作成後は、タイトルと差分が意図した範囲になっているか確認する。

```sh
gh pr view
gh pr diff
```
