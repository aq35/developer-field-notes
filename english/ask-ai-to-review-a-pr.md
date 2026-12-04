# AIにPRレビューを頼みたい

**まず一文で頼む** — このPRをレビューして、既存の動作が壊れそうな箇所があれば指摘してもらえますか？

```text
Could you review this PR and flag anything that might break existing behavior?
```

## PRのURLを添えて、観点まで指定する

```text
Please review this pull request: PR_URL

Focus on bugs, regressions, and missing tests. For each finding, include
the file and line number, when the issue occurs, and what it affects.
Start with the most important findings. If you find no issues, say so
and mention anything you couldn't verify. Review only; don't edit files.
```

`PR_URL` を対象のURLに置き換える。バグ・既存機能の退行・テスト漏れを優先し、指摘ごとに場所、発生条件、影響を書いてもらう。問題が見つからなければその旨と、確認できなかった範囲を報告してもらう。

## 見てほしいことに合わせて一文を差し替える

**変更された箇所に絞る**

```text
Focus on the changes in this PR.
```

**マージ前に直すべき指摘を分ける**

```text
Separate blocking issues from optional suggestions.
```

**更新後に再レビューを頼む**

```text
Could you re-review the latest changes and check whether the previous findings have been addressed?
```

`flag` は「注意が必要な点を指摘する」、`regression` は「以前は動いていたものが変更後に壊れること」。次に使ったら、どの一文で期待した指摘が返ったかをここに残す。
