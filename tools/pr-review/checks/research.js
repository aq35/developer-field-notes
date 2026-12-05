// Review checks: 技術調査・実験・シミュレーション. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "research",
  "layer": "principles",
  "label": "技術調査・実験・シミュレーション",
  "description": "調査・比較・実験・シミュレーションの進め方と結論",
  "defaultEnabled": false,
  "requireDetails": true,
  "groups": [
    {
      "label": "技術調査・実験",
      "heading": "Investigation and experiments",
      "checks": [
        {
          "id": "research-question",
          "label": "目的・仮説・判定基準を事前に決めているか",
          "hint": "実験や検証を計画・報告するとき",
          "text": "Check that the investigation states its question and intended decision. For hypothesis-testing experiments, check that the hypothesis and success and failure criteria were set before seeing results and that the experiment could falsify the hypothesis. For exploratory work, check that exploratory findings are distinguished from confirmatory evidence and that any later decision criteria are clearly labeled.",
          "why": "仮説検証で判定基準を後から決めると、どんな結果でも成功に見えてしまう。探索的調査で見つけた仮説は、検証済みの結論とは区別する。",
          "how": "問いと判断目的を確認し、仮説検証なら仮説と判定基準が結果より前に決まったか、探索なら後から立てた仮説や基準を区別しているかを確かめる。",
          "badExample": "「RDS Proxyで性能が良くなるか試した」とだけ書き、結果を見てから「良くなった」と結論する。",
          "goodExample": "「接続数1,000のとき、p99の応答時間が現状の半分以下なら採用する」と先に決めてから測る。"
        },
        {
          "id": "research-candidates",
          "label": "候補の選択肢を漏らしていないか",
          "hint": "技術や方式を比較して選ぶとき",
          "text": "Check that the comparison includes the realistic alternatives for the stated requirements, including the current approach and doing nothing where relevant, and that each candidate excluded early has a stated reason.",
          "why": "有力な選択肢が最初から抜けていると、比較がどれだけ丁寧でも結論が偏る。",
          "how": "要件から考えられる方式を自分でも挙げ、文書の候補と突き合わせる。外した候補に理由があるかを確かめる。",
          "badExample": "2つのライブラリだけを比べ、標準ライブラリで足りるかを検討していない。",
          "goodExample": "現状維持と標準機能も候補に入れ、外した候補には理由を書く。"
        },
        {
          "id": "research-sources",
          "label": "公式の仕様・ソースコードに基づいているか",
          "hint": "仕様や挙動を根拠に判断するとき",
          "text": "For each claim about how a technology behaves, check whether it is backed by official documentation, source code, or a measurement in this investigation, and whether the version is stated. Read the relevant source passage to verify that it actually supports the claim under the stated conditions. Flag claims that rely only on blog posts, memory, or AI answers when the decision depends on them.",
          "why": "二次情報や古い情報は、バージョンや前提が違うことが多い。判断の根拠が誤っていると、検証全体が無駄になる。",
          "how": "結論を支える主張ごとに出典をたどり、公式文書・ソースコード・実測のどれかに行き着くかを確かめる。",
          "badExample": "「GORMはゼロ値を更新しない」とだけ書き、どのメソッドの話か、どのバージョンかが分からない。",
          "goodExample": "公式ドキュメントの該当箇所とバージョンを示し、手元のテストで挙動を確かめた結果を添える。"
        },
        {
          "id": "research-conditions",
          "label": "比較条件をそろえ、要因を切り分けているか",
          "hint": "ベンチマークや比較実験をするとき",
          "text": "Check that the compared options were measured under the same conditions, such as data size, hardware, configuration, warm-up, and load pattern, and that the experiment changes one factor at a time or explains how it separates the effects of several factors. Check that the number of runs and the variation between them are reported.",
          "why": "条件が違う比較や、複数の要因を同時に変えた実験では、差が何から生まれたのか分からない。",
          "how": "比較の各行で条件を並べて違いがないかを確かめ、測定回数とばらつきが書かれているかを見る。",
          "badExample": "新しい方式だけキャッシュが温まった状態で測り、1回の結果から「速い」と結論する。",
          "goodExample": "両方を同じデータと準備手順で5回ずつ測り、中央値とばらつきを示す。"
        },
        {
          "id": "research-simulation",
          "label": "シミュレーション・検証環境と本番・実機の差",
          "hint": "シミュレーターや検証環境の結果から判断するとき",
          "text": "Where results come from a simulator, an emulator, or a test environment, check that the investigation states how it differs from production or real hardware, such as timing, network conditions, scale, sensor noise, and failure behavior, and whether those differences could change the conclusion. Check whether the simulator or test harness actually models the behavior being claimed, using independent reference behavior, negative controls, or deliberately failing cases where appropriate. Distinguish simulation results from real-world validation.",
          "why": "シミュレーションでは起きない遅延・雑音・故障が、本番や実機では結果を変える。",
          "how": "検証環境と本番・実機の違いを書き出し、それぞれが結論を変えうるかを確かめる。",
          "badExample": "通信遅延のないシミュレーションで成功したので、実機でも動くと結論する。",
          "goodExample": "シミュレーションに遅延とパケット損失を加えて試し、実機で確かめる範囲を明記する。"
        },
        {
          "id": "research-conclusion-scope",
          "label": "結論を検証した範囲より広げていないか",
          "hint": "調査や実験の結論をまとめるとき",
          "text": "Check that each conclusion stays within the conditions that were actually tested, such as versions, scale, workload, and environment, and that untested conditions and remaining risks are stated as open questions rather than implied as results.",
          "why": "小さな規模で確かめた結果を本番の規模に当てはめると、前提が崩れていても気づけない。",
          "how": "結論の文ごとに、それを支える実験条件を対応させ、条件の外まで言い切っていないかを確かめる。",
          "badExample": "1万件のデータでの結果から「本番の1億件でも問題ない」と書く。",
          "goodExample": "「1万件では問題なし。1億件は未検証で、インデックスのサイズが懸念」と書く。"
        },
        {
          "id": "research-reproducibility",
          "label": "第三者が再現できるか",
          "hint": "実験結果を共有・記録するとき",
          "text": "Check that someone else could repeat the experiment from what is recorded: the code or commands, versions, configuration, the data or how it was generated, random seeds when relevant, artifact or commit identifiers, and the environment. Flag results that depend on manual steps that were not recorded.",
          "why": "再現できない結果は確かめようがなく、時間が経つと自分でも同じ判断ができなくなる。",
          "how": "記録だけを見て、同じ実験を始めるのに足りない情報がないかを確かめる。",
          "badExample": "結果のグラフだけが残っていて、どの設定で測ったかが分からない。",
          "goodExample": "実行したコマンド・バージョン・設定ファイル・データの作り方をリポジトリに残す。"
        }
      ]
    }
  ]
});
