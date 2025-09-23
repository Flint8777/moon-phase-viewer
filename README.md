


# 第5回気仙沼星空観望会 - 月齢チェッカー

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-green.svg)]()
[![Language](https://img.shields.io/badge/Language-JavaScript-yellow.svg)]()

任意の日付の月齢と月の満ち欠けを確認できるWebアプリケーションです。  
**月齢キーホルダー制作**のための補助ツールとして開発されました。

## 🌙 特徴

- ✨ **高精度な天文計算**: 任意の日付（1900年～2100年）の月齢を天文学的に正確に計算
- 🎨 **視覚的な月相表示**: SVGによる美しい月の満ち欠け表示（外枠なし・シンプル）
- 📱 **レスポンシブ対応**: スマートフォンから大画面まで最適表示
- 🎯 **シンプルUI**: 直感的な操作で即座に結果表示
- 🏢 **ブランディング**: 気仙沼星空観望会ロゴの美しい表示
- ⚡ **高速動作**: モダンなJavaScript設計による軽快な動作

## 🛠️ 技術仕様

### 天文計算
- **基準時刻**: 日本時間（JST）19:00
- **計算方法**: 太陽と月の黄経差による朔望月計算
- **精度**: 小数点以下1桁表示（±0.05日の精度）
- **対応期間**: 1900年1月1日～2100年12月31日

### フロントエンド技術
- **HTML5**: セマンティックマークアップ・アクセシビリティ対応
- **CSS3**: CSS Variables・レスポンシブ・アニメーション
- **JavaScript**: モジュール化設計・エラーハンドリング
- **SVG**: ベクターベースの月相描画

## 📁 ファイル構成

```
moon-phase/
├── index.html              # メインHTMLファイル（セマンティック・アクセシビリティ対応）
├── styles.css              # スタイルシート（レスポンシブ・CSS Variables）
├── moon-data.js             # 月齢計算コアロジック（天文アルゴリズム）
├── moon-visual.js           # SVG月相描画エンジン
├── script.js               # UIコントローラー（エラーハンドリング・入力検証）
├── README.md               # プロジェクト説明書
├── LICENSE                 # ライセンス情報
├── .gitignore             # Git除外設定
└── Images/
    ├── 観望会ロゴタイプ_白.png  # メインロゴ
    └── OGP-image.png          # ソーシャル共有用画像
```

## 🚀 使用方法

### 基本操作
1. **日付入力**: 年（1900-2100）、月（1-12）、日（1-31）を入力
2. **計算実行**: 「🌙 月齢を確認する」ボタンをクリック
3. **結果確認**: 月齢と月の満ち欠けが即座に表示

### 入力規則
- **年**: 1900年～2100年の範囲
- **月**: 1月～12月
- **日**: 各月の有効日数内（うるう年自動対応）

## 📊 表示情報

### 月齢データ
- **日付表示**: 「YYYY年MM月DD日の月」形式
- **月齢値**: 小数点第1位まで（例：「月齢: 14.3日」）

### 月相ビジュアル
- **SVG描画**: 滑らかなベクター表示
- **位相表現**: 上弦/下弦の正確な表現
- **色彩**: 月の明部（金色）・暗部（黒色）
- **サイズ**: レスポンシブ（200px～150px）

## 🎨 デザイン仕様

### カラーパレット
- **プライマリ**: `#4a90e2` (ブルー)
- **セカンダリ**: `#f39c12` (オレンジ)
- **月の明部**: `#ffd700` (ゴールド)
- **月の暗部**: `#000000` (ブラック)

### レスポンシブブレイクポイント
- **デスクトップ**: 769px以上
- **タブレット**: 481px～768px
- **モバイル**: 480px以下

## ⚙️ 開発情報

### 対応ブラウザ
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### パフォーマンス
- **初期読み込み**: <1秒
- **計算処理**: <100ms
- **SVG描画**: <50ms

## 🔧 カスタマイズ

### 色の変更
```css
:root {
    --primary-color: #4a90e2;  /* メインカラー */
    --light: #ffd700;          /* 月の明部 */
    --shadow: #000000;         /* 月の暗部 */
}
```

### 計算精度の調整
```javascript
// moon-data.js内
ASTRONOMICAL_CONSTANTS.SYNODIC_MONTH_LENGTH = 29.530588853; // 朔望月長
```

## 📝 更新履歴

### Version 1.0.0 (2025-09-23)
- 🎉 初回リリース
- ✅ 月齢計算機能実装
- ✅ SVG月相表示機能
- ✅ レスポンシブデザイン対応
- ✅ アクセシビリティ改善
- ✅ コードリファクタリング完了

## 📄 ライセンス

このプロジェクトは [MIT License](LICENSE) の下で公開されています。

```
MIT License

Copyright (c) 2025 気仙沼星空観望会実行委員会

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

**開発者**: 気仙沼星空観望会実行委員会  
**バージョン**: 1.0.0  
**最終更新**: 2025年9月23日