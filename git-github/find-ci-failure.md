# PRのCIが落ちたので原因を見たい

PRの作業ブランチで、まずどのチェックが失敗したか確認する。

```sh
gh pr checks
```

まだ実行中なら、完了まで待てる。

```sh
gh pr checks --watch
```

失敗した実行のIDを見つける。

```sh
gh run list --branch "$(git branch --show-current)" --limit 5
```

次の `RUN_ID` を実行IDに置き換えて、失敗したステップのログを開く。

```sh
gh run view RUN_ID --log-failed
```

ログの最後にある終了コードから、最初のテスト失敗やビルドエラーまでさかのぼると、直す箇所を絞りやすい。
