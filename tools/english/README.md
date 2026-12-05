# 英文検索・コピーツール

GitHub Pagesでは、既存のPRレビュー依頼ツールと同じサイトの `/english/` に配信する。
ブラウザで[英文検索・コピーツールを開く](https://aq35.github.io/developer-field-notes/english/)。

手元で使うにはリポジトリのルートで次を実行し、`_site/english/index.html` をブラウザで開く。

```sh
mkdir -p _site/english
node tools/english/build.mjs _site/english/index.html
cp tools/english/english.{css,js} _site/english/
```

例文の本文は元のMarkdownで編集する。別のノートから追加するときは、`build.mjs` の `sources` にパスを加え、場面のレベル2見出し、日本語の引用、英文の `text` コードブロックを順に置く。配信ワークフローの変更検知にも、そのノートのパスを含める。
