# 受け入れテスト実行手順（BDD）

**フレームワーク**: @cucumber/cucumber v11 + Playwright  
**形式**: Gherkin（Given / When / Then）  
**レポート**: HTML + JUnit XML

---

## 前提条件

```bash
# アプリの依存パッケージがインストール済みであること
cd client && npm install

# Playwright の Chromium ブラウザをインストール
cd client && npx playwright install chromium
```

---

## 1. 開発サーバーを起動する（受け入れテストの前に必須）

```bash
cd client
npm run dev
# http://localhost:5173 で起動する
```

別ターミナルでテストを実行する。

---

## 2. 全シナリオを実行する

```bash
cd client
npm run test:acceptance
```

**レポート出力先**:
- `client/acceptance-reports/report.html` — HTML レポート（ブラウザで確認）
- `client/acceptance-reports/junit-report.xml` — JUnit XML（CI 連携用）

---

## 3. プロファイル別実行（スモーク / ユーザーストーリー別）

```bash
# @smoke タグのみ（毎デプロイ前のクイック確認 — 約10シナリオ）
npm run test:acceptance:smoke

# US-04（体重グラフ）のみ
npm run test:acceptance:graph

# US-05（タイムライン）のみ
npm run test:acceptance:timeline

# US-06（写真ギャラリー）のみ
npm run test:acceptance:gallery
```

---

## 4. タグを指定して実行する

```bash
# 複数タグの AND 条件
cd client && npx cucumber-js --tags '@smoke and @graph'

# タグの OR 条件
cd client && npx cucumber-js --tags '@US-04 or @US-05'

# 特定タグを除外
cd client && npx cucumber-js --tags 'not @skip'
```

---

## 5. シナリオ一覧

### shared/navigation.feature（`@navigation @shared`）
| # | シナリオ | タグ |
|---|---------|------|
| 1 | BottomNav タブ遷移（3パターン） | `@smoke` |

### US-04_graph/weight-chart.feature（`@US-04 @graph`）
| # | シナリオ | タグ |
|---|---------|------|
| 1 | 0件 → 空状態 | `@smoke` |
| 2 | 1件 → 空状態 | `@smoke` |
| 3 | 3件 → グラフ表示 | `@smoke` |
| 4 | 初期表示「全期間」アクティブ | — |
| 5 | 期間フィルター切り替え（4パターン） | — |
| 6 | 期間内に記録なし → 専用メッセージ | — |

### US-05_timeline/timeline.feature（`@US-05 @timeline`）
| # | シナリオ | タグ |
|---|---------|------|
| 1 | 0件 → 空状態 + 「記録を追加」ボタン | `@smoke` |
| 2 | 3件 → 記録カード表示 | `@smoke` |
| 3 | 10件 → 「もっと読む」非表示 | — |
| 4 | 55件 → 「もっと読む」表示 | — |
| 5 | 「もっと読む」タップ → 追加読み込み | — |
| 6 | 削除 → リストから除去 | `@smoke` |
| 7 | 削除キャンセル → 記録残存 | — |
| 8 | 編集 → フォームページ遷移 | — |

### US-06_gallery/photo-gallery.feature（`@US-06 @gallery`）
| # | シナリオ | タグ |
|---|---------|------|
| 1 | 0件 → 空状態 | `@smoke` |
| 2 | 3件 → 3列グリッド表示 | `@smoke` |
| 3 | 新しい順（ID 降順）で表示 | — |
| 4 | サムネイルタップ → モーダル表示 | `@smoke` |
| 5 | 閉じるボタン → モーダル非表示 | — |
| 6 | Escape キー → モーダル非表示 | — |
| 7 | オーバーレイクリック → モーダル非表示 | — |
| 8 | 削除 → ギャラリーから除去 | `@smoke` |
| 9 | 削除後 → 成功トースト表示 | — |

---

## 6. 新しいシナリオの追加方法（要件追加時）

1. 対応するフィーチャーファイルにシナリオを追記する：
   ```gherkin
   Scenario: 新しい要件のシナリオ
     Given アプリケーションが起動している
     When ...
     Then ...
   ```

2. 新しいステップが必要な場合は対応する `step-definitions/` に追記する

3. 共通ステップ（汎用的なもの）は `step-definitions/shared/common.steps.ts` に追記する

4. `npm run test:acceptance` で全シナリオを実行し、既存テストへの影響を確認する

---

## 7. CI での設定例（GitHub Actions）

```yaml
acceptance-tests:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with: { node-version: 20 }
    - run: cd client && npm ci
    - run: cd client && npx playwright install --with-deps chromium
    - run: cd client && npm run dev &
    - run: cd client && npx wait-on http://localhost:5173
    - run: cd client && npm run test:acceptance:smoke
    - uses: actions/upload-artifact@v4
      if: always()
      with:
        name: cucumber-reports
        path: client/acceptance-reports/
```

---

## トラブルシューティング

| 症状 | 原因 | 対処 |
|-----|------|------|
| `Connection refused` | 開発サーバーが未起動 | `npm run dev` を先に実行 |
| `playwright: not found` | インストール未完了 | `npx playwright install chromium` |
| IndexedDB が前のテストデータを引き継ぐ | hooks.ts の cleanup 漏れ | `Before` フックで `deleteDatabase('OhagiDB')` を確認 |
| タイムアウト | CI 環境が低速 | `setDefaultTimeout(60_000)` に延長 |
| `tsx/esm` が見つからない | tsx が未インストール | `npm install tsx` |
