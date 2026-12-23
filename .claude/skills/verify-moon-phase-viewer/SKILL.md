---
name: verify-moon-phase-viewer
description: 月齢チェッカー（moon-phase-viewer の Web ページ）をローカルで配信し、ブラウザで日付を入れて月の表示を操作・確認する。index.html・styles.css・script.js・moon-data.js・moon-visual.js を変えたとき、変更が画面で動く証拠が要るときに使う。全日付で月の形が正しいかは verify-moon-drawing を使う。
---

# 月齢チェッカーの動作確認

利用者が触るのは 1 枚の Web ページだけ。ビルド、ログイン、データの準備は要らない。操作には Playwright MCP（`mcp__playwright__browser_*`）を使う。

## Launch

リポジトリのルートで、バックグラウンド実行（Bash の `run_in_background: true`）にして打つ。返ってきたタスク ID を控える。

```sh
uv run python -m http.server 8765 --bind 127.0.0.1
```

先に `netstat -ano | grep -E ':8765 .*LISTENING'` で空きを確かめる。使われていたら、そのサーバーには触らず、別の番号に替えて以下の 8765 も読み替える。番号が違えば 2 つ同時に動かせるが、ブラウザは 1 つを共有するので、確認は 1 つずつ行う。

## Doctor

配信中のファイルがこのチェックアウトと同じかを見る。5 行とも `same` なら使える。

```sh
for f in index.html styles.css moon-data.js moon-visual.js script.js; do curl -sf "http://127.0.0.1:8765/$f" | cmp - "$f" && echo "same $f"; done
```

`differ` や `EOF` が出たら、まだ起動していないか、別のフォルダを配信している。

## Drive

1. `browser_navigate` で `http://127.0.0.1:8765/index.html` を開く。ブラウザは前に開いたときの JS や CSS をキャッシュから使うことがあり、Doctor の `curl` では分からない。開いたら `browser_evaluate` で次を実行し、もう一度 `browser_navigate` で開き直す。ファイルを直したあとも同じ。

   ```js
   async () => { await Promise.all(['index.html', 'styles.css', 'moon-data.js', 'moon-visual.js', 'script.js'].map((f) => fetch(f, { cache: 'reload' }))); }
   ```

2. `browser_fill_form` で `#year`・`#month`・`#day` に入れる（type は `textbox`）。
3. `browser_click` で `#check-moon`（「月齢を確認する」）を押す。
4. `browser_snapshot` で `#result-title` と `#moon-age` の文字を読む。月の絵は `#moonSvg` にあり、スナップショットには形が出ないので、画像で見る。

機能ごとの手順と期待する結果は [features/README.md](features/README.md) にある。変更が触れる機能のファイルをすべて回す。

## Evidence

証拠は `tmp/verify/<YYYYMMDD>-<内容>/` に置く（`tmp/` は git の対象外）。先に `mkdir -p` で作り、`browser_take_screenshot` の `filename` にこのパスを渡す。

- ボタンを押したあとの、日付・月の絵・月齢が 1 枚に入った画像。カードだけなら `target` に `.moon-visual-card` を渡す。
- 入力と結果の文字が載ったスナップショット。
- `browser_console_messages`（level `warning`）の結果。期待は 0 件。

`browser_evaluate` で `checkMoonPhase()` や `getMoonState()` を直接呼んだ結果は証拠にしない。入力欄とボタンを使う。

## Cleanup

1. `browser_close` でページを閉じる。
2. Launch で控えたタスク ID を TaskStop で止める。プロセス名では止めない。
3. `netstat -ano | grep -E ':8765 .*LISTENING'` に何も出ないのを確かめる。
4. `tmp/verify/` の証拠は残す。`.playwright-mcp/` は自動のスナップショット置き場で、git の対象外。
