# 開いたときの表示

ページを開くと、入力欄に今日の日付が入り、今日の月がすでに出ている。

## Sub-features

- `first-today`: 入力欄と見出しが、見ている端末の今日の日付になる。
- `first-result`: ボタンを押さなくても結果のカードが見える。
- `first-logo`: 白いロゴ画像が出る。
- `first-phone`: スマホ幅で入力欄が縦に並ぶ。

## How to get to it (user POV)

- ページの URL を開く。
- スマホのホーム画面に追加したアイコンから開く。

## Driving it with Playwright MCP

Preconditions: サーバーが動いている。

- **パソコン幅。** `browser_resize` で 1280×900 にして開く。`#year`・`#month`・`#day` と `#result-title` が今日の日付になり、`#moon-result` に `hidden` クラスが無い。
- **スマホ幅。** `browser_resize` で 390×844 にして開き直す。年・月・日が縦に並び、カードの左右に同じ幅の余白がある。
- **証拠。** 幅ごとに画面の画像を撮る。

## Gotchas

- 今日の日付は端末の時刻で決まる。期待値は同じブラウザの `new Date()` から取る。
- `body` は横にはみ出した分を隠すので、横スクロールの有無でははみ出しが分からない。カードの右端の位置を測る。
- スマホ幅で `fullPage: true` の画像を撮ると、右端の約 15 px が切れ、カードがはみ出して見える。余白は `.moon-visual-card` の `getBoundingClientRect()` を `document.documentElement.clientWidth` と比べて測る（375 に対し左 8・右 366.7 なら正常）。
- ホーム画面のアイコンからの起動は、この手順では試せない。未確認として報告する。
