# AGENTS.md

## Project

- 静的サイト（HTML/CSS/JS のみ、ビルド・バックエンド・依存なし）
- 3つのJSは `<script src>` でロードされグローバル共有（`SYNODIC_MONTH` 等）
- 配信先: GitHub Pages `https://flint8777.github.io/moon-phase-viewer/`

## Local Preview

- `python3 -m http.server <port>` でローカル起動（`python -m` はWindowsで失敗する）
- 構文チェック: `node --check script.js`

## CSP Notes

- HTTPヘッダー設定不可（GitHub Pages）→ CSPは `<meta http-equiv>` で配置
- `frame-ancestors` はメタタグで無効（コンソールエラーになる）。使わない

## Verification

- 画面の変更は `.claude/skills/verify-moon-phase-viewer/` の手順でブラウザから確かめる
- 月齢計算・月の描画・日付の検証を変えたら `node .claude/skills/verify-moon-drawing/check.mjs` を走らせる（全日付、約 10 秒）
