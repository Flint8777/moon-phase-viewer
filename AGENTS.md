# AGENTS.md

## Project

- 静的サイト（HTML/CSS/JS のみ、ビルド・バックエンド・依存なし）
- 3つのJSは `<script src>` でロードされグローバル共有（`SYNODIC_MONTH` 等）
- 配信先: GitHub Pages `https://flint8777.github.io/TEST_KesenNuma-StarryNight/moon-phase/`

## Local Preview

- `python3 -m http.server <port>` でローカル起動（`python -m` はWindowsで失敗する）
- 構文チェック: `node --check script.js`

## CSP Notes

- HTTPヘッダー設定不可（GitHub Pages）→ CSPは `<meta http-equiv>` で配置
- `frame-ancestors` はメタタグで無効（コンソールエラーになる）。使わない
