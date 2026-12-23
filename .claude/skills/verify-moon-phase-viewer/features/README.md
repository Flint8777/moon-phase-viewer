# 月齢チェッカーの機能一覧

画面の動作を確かめるときの手順書。操作の前にこのページを読み、変更が触れる機能のファイルを順に回す。

## 前提

- `SKILL.md` の Launch と Doctor が済み、`http://127.0.0.1:8765/index.html` を配信している。
- 自分が起動したサーバーだけを操作する。

## 操作の決まり

- 手順ごとにページを開き直してから始める。
- 要素は id（`#year`・`#month`・`#day`・`#check-moon`・`#result-title`・`#moon-age`・`#moonSvg`）で指定する。
- 試せなかった入り口は、試した操作と理由を書いて報告する。別の入り口で代えて「確認済み」にしない。

## 機能

- [日付から月を見る](./check-date.md): 日付を入れて月齢と月の絵を出す。
- [開いたときの表示](./first-view.md): 今日の月が最初から出る。スマホ幅の表示も含む。
- [無効な日付を断る](./invalid-date.md): 実在しない日付や範囲外の年に警告を出す。

各ファイルは `Sub-features`・`How to get to it (user POV)`・`Driving it with Playwright MCP`・`Gotchas` の 4 節で書く。
