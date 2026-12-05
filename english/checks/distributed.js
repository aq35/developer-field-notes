// Review checks: 分散システム. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "distributed",
  "layer": "architecture",
  "label": "分散システム",
  "description": "複数のサービス・キュー・機器が連携する処理",
  "defaultEnabled": false,
  "requireDetails": true,
  "groups": [
    {
      "label": "分散システム",
      "heading": "Distributed systems",
      "checks": [
        {
          "id": "dist-source-of-truth",
          "label": "状態の正本と写しの同期",
          "hint": "複数のサービスや機器が同じ状態を持つとき",
          "text": "For each piece of state this change reads or writes across services or devices, identify which system is the source of truth, how other copies are updated, and what happens when copies disagree. Distinguish desired state, observed state and confirmed outcomes, and identify authority separately for each state field when necessary. Flag decisions made from a copy that may be stale when the decision needs the current state.",
          "why": "正本が決まっていないと、どの値で判断するかが場所ごとに変わり、食い違いを直せなくなる。",
          "how": "状態ごとに、書き込む場所・読む場所・同期の方法を書き出し、食い違ったときにどちらに合わせるかを確かめる。",
          "badExample": "在庫数をサービスAとBの両方が書き換えていて、どちらが正しいか決まっていない。",
          "goodExample": "在庫数の正本をAに決め、Bはイベントで受け取った写しを表示にだけ使う。"
        },
        {
          "id": "dist-ordering",
          "label": "イベントの重複・順序の入れ替わり",
          "hint": "イベントやメッセージを受け取って状態を更新するとき",
          "text": "Where the change consumes events or messages, check what happens when the same event arrives twice or an older event arrives after a newer one. Check whether the consumer detects duplicates and stale events, for example with an event ID or a version number, instead of relying on delivery order.",
          "why": "多くのキューは同じメッセージを2回以上届けることがあり、順序も保証しない。古いイベントで新しい状態を上書きすると、正しい状態に戻らない。",
          "how": "同じイベントを2回流した場合と、古いイベントが新しいイベントの後に届いた場合の最終状態を、コードかテストで追う。",
          "badExample": "「停止」の後に遅れて届いた「開始」イベントで、状態が開始に戻る。",
          "goodExample": "状態にバージョン番号を持たせ、手元より古いバージョンのイベントは捨てる。"
        },
        {
          "id": "dist-unknown-outcome",
          "label": "外部への副作用と記録の順序・結果不明の扱い",
          "hint": "決済・メール送信・機器の操作など、外部に影響する処理を呼ぶとき",
          "text": "Where the change triggers a side effect outside this system, such as a payment, an email, a message, or a device action, check the order in which the intent, the action, and the result are recorded. Determine what is lost if the process stops between recording and acting, and how an outcome left unknown by a timeout or crash is handled: it should be treated as unknown rather than assumed to have failed. Reconcile before retrying unless the operation is demonstrably safe to replay under its actual idempotency contract, including key scope and retention. Note that recording intent only makes recovery decisions possible; it does not make the side effect itself safe or successful.",
          "why": "記録と副作用の間で処理が止まると、「実行したのに記録がない」か「記録したのに実行していない」状態が残る。タイムアウトは失敗ではなく、結果が分からない状態である。",
          "how": "副作用の直前・直後でプロセスが止まった場合と、応答がタイムアウトした場合について、再起動後に何が起きるかを追う。",
          "badExample": "外部に動作を要求してから結果を保存する。保存の前に止まると、動作した事実が失われ、再起動後にもう一度要求してしまう。",
          "goodExample": "要求前に実行の意図を保存し、結果不明なら照合して再実行を判断する。再送が安全と保証される場合は、冪等性キーの適用範囲・保持期間を守って再送する。"
        },
        {
          "id": "dist-durability",
          "label": "停止・再起動で失われる状態",
          "hint": "メモリ上のキューや状態、ローカルファイルを使うとき",
          "text": "Identify state the change keeps only in memory or on local disk, such as queues, buffers, counters, and in-progress work. Check what is lost or processed twice when the process crashes, restarts, or is redeployed, and whether that is acceptable or recoverable. For persisted state, check atomicity, write failures and corruption, including whether a failed load is distinguishable from missing data.",
          "why": "デプロイや障害による再起動は日常的に起きる。メモリ上だけにある状態は、そのたびに消える。",
          "how": "処理の途中でプロセスを止めたと仮定し、再起動後に残るもの・失われるもの・二重に処理されるものを書き出す。",
          "badExample": "送信待ちの通知をメモリ上の配列に溜めて、定期的に送る。",
          "goodExample": "送信待ちをDBかキューに保存し、送信済みの印を付けてから消す。"
        },
        {
          "id": "dist-isolation",
          "label": "障害の波及を止められるか",
          "hint": "他のサービスを同期的に呼ぶ処理を追加するとき",
          "text": "Where the change adds a synchronous dependency on another service, check whether a slow or failing dependency can tie up threads, connections, or queues shared with unrelated work, and whether timeouts, concurrency limits, or a fallback keep the failure contained.",
          "why": "1つの遅いサービスを全リクエストが待つと、接続や処理枠が埋まり、関係のない機能まで止まる。",
          "how": "呼び出し先が30秒応答しない場合に、呼び出し側で何が待たされ、何が埋まるかを追う。",
          "badExample": "遅い外部APIの呼び出しと通常の処理が、同じ接続プールや処理枠を取り合う。",
          "goodExample": "外部APIの呼び出しに短いタイムアウトと同時実行数の上限を設け、超えたら機能を絞った応答を返す。"
        },
        {
          "id": "dist-clock",
          "label": "サーバー・機器間の時計のずれ",
          "hint": "別のサーバーや機器が付けた時刻を比較や判定に使うとき",
          "text": "Where the change compares timestamps produced by different machines or devices, or uses wall-clock time to order events or measure durations, check the effect of clock skew and of clocks moving backwards. Check that durations are measured with a monotonic clock, and that ordering does not depend on timestamps from different clocks unless the tolerated skew is stated.",
          "why": "サーバーや機器の時計はずれるうえ、時刻合わせで巻き戻ることもある。別々の時計の時刻を比べると、順序や期限を誤って判定する。",
          "how": "時刻がどの時計で付けられたかを確かめ、2つの時計が数秒ずれた場合・巻き戻った場合の判定結果を追う。",
          "badExample": "機器が付けた時刻とサーバーの現在時刻を比べて、命令の期限切れを判定する。",
          "goodExample": "期限はサーバー側の時計だけで判定し、経過時間は単調増加する時計で測る。"
        }
      ]
    }
  ]
});
