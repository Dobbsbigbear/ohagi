# Unit 2: コアUI — コード生成サマリー

## 生成ファイル一覧

### パッケージ更新 (Steps 1-2)

| ファイル | 変更内容 |
|---------|---------|
| `client/package.json` | lucide-react ^0.400.0 / @testing-library/jest-dom ^6.4.0 追加 |
| `client/src/test/setup.ts` | `import '@testing-library/jest-dom'` 追加 |

### エントリーポイント (Steps 3-5)

| ファイル | 説明 |
|---------|------|
| `client/src/main.tsx` | ReactDOM.createRoot + ErrorBoundary ラップ |
| `client/src/App.tsx` | BrowserRouter + Routes（6ルート定義） |
| `client/src/components/ErrorBoundary.tsx` | class component、エラー時フォールバックUI |

### レイアウトコンポーネント (Steps 6-7)

| ファイル | 説明 |
|---------|------|
| `client/src/components/layout/AppLayout.tsx` | Outlet / BottomNav / Toast / ConfirmDialog + PATTERN-03（ストレージ監視） |
| `client/src/components/layout/BottomNav.tsx` | 5タブ / lucide-react アイコン / PATTERN-11（pathname アクティブ検出） |

### 共通UIコンポーネント (Steps 8-11)

| ファイル | 説明 |
|---------|------|
| `client/src/components/ui/Toast.tsx` | useUIStore 連携 / type 別スタイル / role="alert" |
| `client/src/components/ui/ConfirmDialog.tsx` | モーダル / Escape キー / フォーカストラップ |
| `client/src/components/ui/EmptyState.tsx` | icon / title / description / action Props |
| `client/src/components/ui/LoadingSpinner.tsx` | animate-spin / 3サイズ / role="status" |

### 機能コンポーネント (Steps 12-13)

| ファイル | 説明 |
|---------|------|
| `client/src/components/features/WeightInput.tsx` | Controlled / aria-describedby / PATTERN-07 |
| `client/src/components/features/PhotoPicker.tsx` | 3層写真管理 / PATTERN-09 / 最大5枚 |

### ページ (Steps 14-16)

| ファイル | 説明 |
|---------|------|
| `client/src/pages/HomePage.tsx` | 最新記録・写真表示 / EmptyState / PATTERN-02/06 |
| `client/src/pages/RecordFormPage.tsx` | 新規/編集両対応 / PATTERN-07/08/09/10 |
| `client/src/pages/ProfilePage.tsx` | プロファイル編集フォーム |

### Unit 3 プレースホルダー (Steps 17-19)

| ファイル | 説明 |
|---------|------|
| `client/src/pages/GraphPage.tsx` | プレースホルダー（Unit 3 で実装） |
| `client/src/pages/TimelinePage.tsx` | プレースホルダー（Unit 3 で実装） |
| `client/src/pages/PhotoGalleryPage.tsx` | プレースホルダー（Unit 3 で実装） |

### テスト (Steps 20-26)

| ファイル | カバー範囲 |
|---------|----------|
| `client/src/components/layout/__tests__/BottomNav.test.tsx` | 全パス × アクティブタブ / クエリパラメータ無視 |
| `client/src/components/features/__tests__/WeightInput.test.tsx` | エラー表示 / PBT (fc.float) |
| `client/src/components/features/__tests__/PhotoPicker.test.tsx` | 追加・削除・上限チェック |
| `client/src/pages/__tests__/RecordFormPage.test.tsx` | バリデーション失敗 / エラークリア / モード判別 |
| `client/src/pages/__tests__/ProfilePage.test.tsx` | バリデーション / フォーム初期値反映 / saveProfile 呼び出し |
| `client/src/components/ui/__tests__/Toast.test.tsx` | type 別スタイル / 閉じるボタン / role="alert" |
| `client/src/components/ui/__tests__/ConfirmDialog.test.tsx` | onConfirm / cancel / role="dialog" |

## 実装パターン適用

| パターン | 実装箇所 |
|---------|---------|
| PATTERN-02: ObjectURL + cleanup | HomePage / RecordFormPage |
| PATTERN-03: ストレージ監視 | AppLayout（マウント時） |
| PATTERN-07: Controlled Form | RecordFormPage / ProfilePage |
| PATTERN-08: 送信ゲート | RecordFormPage / ProfilePage |
| PATTERN-09: 写真プレビュー差分管理 | RecordFormPage（編集モード） |
| PATTERN-10: URL ベースモード検出 | RecordFormPage（`useSearchParams`） |
| PATTERN-11: BottomNav アクティブ | BottomNav（`useLocation`） |

## テスト実行方法

```bash
cd client
npm install
npm run test:run
```
