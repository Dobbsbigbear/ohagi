# Code Generation Plan — Unit 3: 可視化

## ユニット情報
- **ユニット名**: 可視化 (visualization)
- **担当ストーリー**: US-04（体重グラフ）, US-05（タイムライン）, US-06（写真ギャラリー）
- **アプリコード配置**: `client/src/`
- **ドキュメント配置**: `aidlc-docs/construction/visualization/code/`

## 依存関係
- Unit 1: RecordService, PhotoService, useRecordStore, useUIStore ✅
- Unit 2: EmptyState, LoadingSpinner, BottomNav, Toast, ConfirmDialog ✅
- 既存プレースホルダー: GraphPage.tsx, TimelinePage.tsx, PhotoGalleryPage.tsx（上書き）

## 実装ファイル一覧

| ステップ | ファイル | 操作 |
|---------|---------|------|
| 1 | `client/src/utils/dateUtils.ts` | 編集（`formatXAxisDate` 追加） |
| 2 | `client/src/components/features/WeightChart.tsx` | 新規作成 |
| 3 | `client/src/pages/GraphPage.tsx` | 上書き（プレースホルダー → 完全実装） |
| 4 | `client/src/pages/TimelinePage.tsx` | 上書き（プレースホルダー → 完全実装） |
| 5 | `client/src/components/features/PhotoThumbnail.tsx` | 新規作成 |
| 6 | `client/src/components/features/PhotoModal.tsx` | 新規作成 |
| 7 | `client/src/pages/PhotoGalleryPage.tsx` | 上書き（プレースホルダー → 完全実装） |
| 8 | `client/src/utils/__tests__/dateUtils.test.ts` | 編集（`formatXAxisDate` テスト追加） |
| 9 | `client/src/components/features/__tests__/WeightChart.test.tsx` | 新規作成 |
| 10 | `client/src/pages/__tests__/GraphPage.test.tsx` | 新規作成 |
| 11 | `client/src/pages/__tests__/TimelinePage.test.tsx` | 新規作成 |
| 12 | `client/src/components/features/__tests__/PhotoThumbnail.test.tsx` | 新規作成 |
| 13 | `client/src/components/features/__tests__/PhotoModal.test.tsx` | 新規作成 |
| 14 | `client/src/pages/__tests__/PhotoGalleryPage.test.tsx` | 新規作成 |
| 15 | `aidlc-docs/construction/visualization/code/code-summary.md` | 新規作成 |

## 実行チェックリスト

- [x] **Step 1**: `dateUtils.ts` — `formatXAxisDate(dateStr, period)` 純粋関数を追加（PATTERN-12, US-04）
- [x] **Step 2**: `WeightChart.tsx` — Recharts 折れ線グラフ。useMemo + CustomTooltip + aria-label（PATTERN-12, US-04）
- [x] **Step 3**: `GraphPage.tsx` — 期間フィルターボタン群、`selectFilteredRecords`、EmptyState 分岐（US-04）
- [x] **Step 4**: `TimelinePage.tsx` — ページネーション、RecordCard 内部コンポーネント、削除ロジック（PATTERN-01, US-05）
- [x] **Step 5**: `PhotoThumbnail.tsx` — ObjectURL 遅延ロード・cleanup（PATTERN-02, US-05, US-06）
- [x] **Step 6**: `PhotoModal.tsx` — activePhotoId 監視、race condition 防止、削除フロー（PATTERN-14, US-06）
- [x] **Step 7**: `PhotoGalleryPage.tsx` — 3列グリッド、id降順ソート、PhotoModal 連携（US-06）
- [x] **Step 8**: `dateUtils.test.ts` — `formatXAxisDate` 単体テスト（4期間 × 各フォーマット）+ PBT
- [x] **Step 9**: `WeightChart.test.tsx` — Recharts モック（PATTERN-13）、EmptyState 判定テスト
- [x] **Step 10**: `GraphPage.test.tsx` — EmptyState 2パターン、期間フィルター動作、PBT
- [x] **Step 11**: `TimelinePage.test.tsx` — 空状態、削除後整合性、「もっと読む」表示制御
- [x] **Step 12**: `PhotoThumbnail.test.tsx` — createObjectURL/revokeObjectURL 呼び出し確認（PATTERN-02）
- [x] **Step 13**: `PhotoModal.test.tsx` — 削除フロー順序、cleanup 確認
- [x] **Step 14**: `PhotoGalleryPage.test.tsx` — onDeleted コールバック後のリスト更新
- [x] **Step 15**: `code-summary.md` — 生成ファイル一覧とパターン適用箇所のドキュメント

## 適用パターン早見表

| パターン | 適用ファイル |
|---------|------------|
| PATTERN-01 | TimelinePage（ページネーション） |
| PATTERN-02 | PhotoThumbnail / PhotoModal |
| PATTERN-06 | GraphPage（selectFilteredRecords） |
| PATTERN-12 | WeightChart（chartData useMemo） |
| PATTERN-13 | WeightChart.test, GraphPage.test（vi.mock） |
| PATTERN-14 | PhotoModal（race condition 防止） |
