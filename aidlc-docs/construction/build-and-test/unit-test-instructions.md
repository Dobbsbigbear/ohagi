# ユニットテスト実行手順

**テストフレームワーク**: Vitest v1 + @testing-library/react + fast-check (PBT)  
**IndexedDB モック**: fake-indexeddb v5

## 1. 全ユニットテストを実行する

```bash
cd client
npm run test:run
```

**期待する出力**:
```
 ✓ src/services/__tests__/RecordService.test.ts
 ✓ src/services/__tests__/PhotoService.test.ts
 ✓ src/services/__tests__/ProfileService.test.ts
 ✓ src/utils/__tests__/validators.test.ts
 ✓ src/utils/__tests__/dateUtils.test.ts
 ✓ src/stores/__tests__/useRecordStore.test.ts
 ✓ src/stores/__tests__/useUIStore.test.ts
 ✓ src/components/layout/__tests__/BottomNav.test.tsx
 ✓ src/components/features/__tests__/WeightInput.test.tsx
 ✓ src/components/features/__tests__/PhotoPicker.test.tsx
 ✓ src/components/features/__tests__/WeightChart.test.tsx
 ✓ src/components/features/__tests__/PhotoThumbnail.test.tsx
 ✓ src/components/features/__tests__/PhotoModal.test.tsx
 ✓ src/components/ui/__tests__/Toast.test.tsx
 ✓ src/components/ui/__tests__/ConfirmDialog.test.tsx
 ✓ src/pages/__tests__/RecordFormPage.test.tsx
 ✓ src/pages/__tests__/ProfilePage.test.tsx
 ✓ src/pages/__tests__/GraphPage.test.tsx
 ✓ src/pages/__tests__/TimelinePage.test.tsx
 ✓ src/pages/__tests__/PhotoGalleryPage.test.tsx

 Test Files  20 passed (20)
 Tests       XX passed (XX)
 Duration    X.XXs
```

## 2. ウォッチモードで開発しながらテスト

```bash
cd client
npm test
# ファイル変更を自動検知してテストを再実行する
```

## 3. テスト UI で結果を確認する

```bash
cd client
npm run test:ui
# http://localhost:51204 でブラウザ UI が開く
```

## 4. テスト対象別に実行する

```bash
# Unit 1（データ層）のみ
cd client && npx vitest run src/services src/utils/__ src/stores

# Unit 2（コアUI）のみ
cd client && npx vitest run src/components src/pages/__tests__/RecordFormPage src/pages/__tests__/ProfilePage

# Unit 3（可視化）のみ
cd client && npx vitest run src/components/features/__tests__/WeightChart \
  src/components/features/__tests__/PhotoThumbnail \
  src/components/features/__tests__/PhotoModal \
  src/pages/__tests__/GraphPage \
  src/pages/__tests__/TimelinePage \
  src/pages/__tests__/PhotoGalleryPage
```

## 5. テスト失敗時の対処

| 症状 | 原因 | 対処 |
|-----|------|------|
| `fake-indexeddb` 関連エラー | IndexedDB のリセット漏れ | `beforeEach` でストアをリセットしているか確認 |
| `vi.mock` が効かない | import 順の問題 | モックをファイル先頭に配置 |
| PBT でランダム失敗 | シードが固定されていない | `fc.assert(..., { seed: X })` で再現 |
| React act() 警告 | 非同期更新の考慮漏れ | `await waitFor(() => ...)` に変更 |

## テストカバレッジ対象（Unit 別）

### Unit 1: データ層
- `RecordService`: CRUD 全操作、エラーラッピング
- `PhotoService`: Blob 管理、cascade 削除
- `ProfileService`: upsert、id 固定
- `validators`: 境界値、PBT
- `dateUtils`: formatDate / filterByPeriod / formatXAxisDate、PBT
- `useRecordStore`: fetchRecords / CRUD / selector
- `useUIStore`: toast タイマー / confirm / photo

### Unit 2: コアUI
- `BottomNav`: アクティブ検出（5パス）
- `WeightInput`: バリデーション表示、PBT
- `PhotoPicker`: 追加制限、削除ボタン
- `RecordFormPage`: バリデーション、編集モード
- `ProfilePage`: バリデーション、保存
- `Toast` / `ConfirmDialog`: 表示・操作

### Unit 3: 可視化
- `WeightChart`: Recharts モック + EmptyState 判定 + PBT
- `PhotoThumbnail`: PATTERN-02 cleanup
- `PhotoModal`: 削除フロー順序、Escape キー
- `GraphPage`: EmptyState 2パターン、期間フィルター + PBT
- `TimelinePage`: 削除整合性、「もっと読む」表示
- `PhotoGalleryPage`: onDeleted コールバック、id 降順
