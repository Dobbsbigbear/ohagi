# Code Generation Plan — Unit 2: コアUI

## ユニット情報
- **ユニット名**: コアUI (core-ui)
- **コードベースタイプ**: Greenfield / React SPA
- **コード配置**: `client/` ディレクトリ（サーバー/クライアント分離方針）
- **ワークスペースルート**: `/Users/ooyama_te/claude/aidlc-tutorial/`
- **担当ストーリー**: US-01, US-02, US-03, US-10

## 参照アーティファクト
- `aidlc-docs/construction/core-ui/functional-design/domain-entities.md`
- `aidlc-docs/construction/core-ui/functional-design/business-rules.md`
- `aidlc-docs/construction/core-ui/functional-design/business-logic-model.md`
- `aidlc-docs/construction/core-ui/functional-design/frontend-components.md`
- `aidlc-docs/construction/core-ui/nfr-design/nfr-design-patterns.md`
- `aidlc-docs/construction/core-ui/nfr-design/logical-components.md`

---

## 生成ファイル一覧

### アプリケーションコード（`client/`）
| ステップ | ファイル | 説明 |
|---------|---------|------|
| Step 1 | `client/package.json` | lucide-react / @testing-library/* 追加 |
| Step 2 | `client/src/test/setup.ts` | @testing-library/jest-dom インポート追加 |
| Step 3 | `client/src/main.tsx` | ReactDOM.createRoot + ErrorBoundary |
| Step 4 | `client/src/App.tsx` | React Router v6 ルーティング（6ルート） |
| Step 5 | `client/src/components/ErrorBoundary.tsx` | 例外キャッチ・フォールバックUI |
| Step 6 | `client/src/components/layout/AppLayout.tsx` | Outlet + BottomNav + Toast + ConfirmDialog + ストレージ監視 |
| Step 7 | `client/src/components/layout/BottomNav.tsx` | 5タブ + lucide-react + アクティブ検出 |
| Step 8 | `client/src/components/ui/Toast.tsx` | 成功/エラー/情報 toast |
| Step 9 | `client/src/components/ui/ConfirmDialog.tsx` | 削除確認モーダル + フォーカストラップ |
| Step 10 | `client/src/components/ui/EmptyState.tsx` | データなし案内UI |
| Step 11 | `client/src/components/ui/LoadingSpinner.tsx` | ローディングインジケーター |
| Step 12 | `client/src/components/features/WeightInput.tsx` | 体重入力 + バリデーションエラー表示 |
| Step 13 | `client/src/components/features/PhotoPicker.tsx` | 写真選択・プレビュー・削除 (PATTERN-09) |
| Step 14 | `client/src/pages/HomePage.tsx` | 最新体重・写真・EmptyState |
| Step 15 | `client/src/pages/RecordFormPage.tsx` | 体重記録フォーム 新規/編集 (PATTERN-07/08/09/10) |
| Step 16 | `client/src/pages/ProfilePage.tsx` | プロファイル編集フォーム |
| Step 17 | `client/src/pages/GraphPage.tsx` | Unit 3 プレースホルダー |
| Step 18 | `client/src/pages/TimelinePage.tsx` | Unit 3 プレースホルダー |
| Step 19 | `client/src/pages/PhotoGalleryPage.tsx` | Unit 3 プレースホルダー |

### テストコード（`client/src/`）
| ステップ | ファイル | テスト内容 |
|---------|---------|----------|
| Step 20 | `client/src/components/layout/__tests__/BottomNav.test.tsx` | ルート別アクティブタブ検出 |
| Step 21 | `client/src/components/features/__tests__/WeightInput.test.tsx` | エラー表示 + PBT |
| Step 22 | `client/src/components/features/__tests__/PhotoPicker.test.tsx` | 写真追加・削除・上限チェック |
| Step 23 | `client/src/pages/__tests__/RecordFormPage.test.tsx` | 送信フロー（新規・バリデーション） |
| Step 24 | `client/src/pages/__tests__/ProfilePage.test.tsx` | 保存フロー |
| Step 25 | `client/src/components/ui/__tests__/Toast.test.tsx` | type 別スタイル + 表示/非表示 |
| Step 26 | `client/src/components/ui/__tests__/ConfirmDialog.test.tsx` | 確認・キャンセルボタン動作 |

### ドキュメント（`aidlc-docs/`）
| ステップ | ファイル | 説明 |
|---------|---------|------|
| Step 27 | `aidlc-docs/construction/core-ui/code/code-summary.md` | 生成コードのサマリー |

---

## 実行ステップ（チェックリスト）

### Part 1: パッケージ更新
- [x] **Step 1**: `client/package.json` — lucide-react ^0.400.0 / @testing-library/react ^16.0.0 / @testing-library/user-event ^14.5.0 / @testing-library/jest-dom ^6.4.0
- [x] **Step 2**: `client/src/test/setup.ts` — `import '@testing-library/jest-dom'` 追加

### Part 2: エントリーポイント
- [x] **Step 3**: `client/src/main.tsx` — createRoot + ErrorBoundary (LC-12)
- [x] **Step 4**: `client/src/App.tsx` — BrowserRouter + Routes 6ルート (LC-01〜07)
- [x] **Step 5**: `client/src/components/ErrorBoundary.tsx` — class component (LC-12)

### Part 3: レイアウトコンポーネント
- [x] **Step 6**: `client/src/components/layout/AppLayout.tsx` — Outlet / BottomNav / Toast / ConfirmDialog / PATTERN-03 (LC-01)
- [x] **Step 7**: `client/src/components/layout/BottomNav.tsx` — 5タブ / lucide-react / PATTERN-11 (LC-02)

### Part 4: 共通UIコンポーネント
- [x] **Step 8**: `client/src/components/ui/Toast.tsx` — useUIStore連携 / role="alert" (LC-08)
- [x] **Step 9**: `client/src/components/ui/ConfirmDialog.tsx` — モーダル / フォーカストラップ (LC-09)
- [x] **Step 10**: `client/src/components/ui/EmptyState.tsx` — icon/title/action Props (LC-10)
- [x] **Step 11**: `client/src/components/ui/LoadingSpinner.tsx` — animate-spin / size Props (LC-11)

### Part 5: 機能コンポーネント
- [x] **Step 12**: `client/src/components/features/WeightInput.tsx` — Controlled / aria / PATTERN-07 (LC-05)
- [x] **Step 13**: `client/src/components/features/PhotoPicker.tsx` — 3層写真管理 / PATTERN-09 (LC-06)

### Part 6: ページ
- [x] **Step 14**: `client/src/pages/HomePage.tsx` — 最新記録 / PATTERN-02/06 (LC-03)
- [x] **Step 15**: `client/src/pages/RecordFormPage.tsx` — 新規/編集 / PATTERN-07/08/09/10 (LC-04)
- [x] **Step 16**: `client/src/pages/ProfilePage.tsx` — プロファイルフォーム (LC-07)

### Part 7: Unit 3 プレースホルダー
- [x] **Step 17**: `client/src/pages/GraphPage.tsx` — placeholder（Unit 3 で実装）
- [x] **Step 18**: `client/src/pages/TimelinePage.tsx` — placeholder（Unit 3 で実装）
- [x] **Step 19**: `client/src/pages/PhotoGalleryPage.tsx` — placeholder（Unit 3 で実装）

### Part 8: テスト
- [x] **Step 20**: `BottomNav.test.tsx` — 各パスでアクティブタブを検証
- [x] **Step 21**: `WeightInput.test.tsx` — エラー表示 + PBT (fc.float)
- [x] **Step 22**: `PhotoPicker.test.tsx` — 追加・削除・上限チェック
- [x] **Step 23**: `RecordFormPage.test.tsx` — バリデーション失敗 / 正常送信フロー
- [x] **Step 24**: `ProfilePage.test.tsx` — バリデーション / 保存フロー
- [x] **Step 25**: `Toast.test.tsx` — type 別スタイル / 表示切り替え
- [x] **Step 26**: `ConfirmDialog.test.tsx` — onConfirm / closeConfirm 動作

### Part 9: ドキュメント
- [x] **Step 27**: `code-summary.md`

---

## ストーリートレーサビリティ

| ストーリー | 実装ステップ |
|----------|-----------|
| US-01 (ホーム画面を見る) | Step 6 (AppLayout), Step 7 (BottomNav), Step 14 (HomePage) |
| US-02 (体重を記録する) | Step 12 (WeightInput), Step 15 (RecordFormPage) |
| US-03 (写真を添付する) | Step 13 (PhotoPicker), Step 15 (RecordFormPage 統合) |
| US-10 (プロファイルを編集する) | Step 16 (ProfilePage) |
