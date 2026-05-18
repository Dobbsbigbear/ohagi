# Logical Components — Unit 3: 可視化

Unit 2 で定義した LC-01〜12 を継承し、Unit 3 固有のコンポーネントを追加定義する。

---

## LC-13: GraphPage

**種別**: Container（データ取得・状態管理）

**責務**:
- `useRecordStore` から `records`, `period`, `setPeriod`, `fetchRecords`, `selectFilteredRecords` を取得
- records が空のときマウント時に `fetchRecords()` を呼び出す
- 期間フィルターボタンの UI を提供し、`setPeriod` を呼び出す
- `filteredRecords` を WeightChart に渡す

**インターフェース**:
```typescript
// Props: なし
// 依存ストア:
// - useRecordStore: records, period, setPeriod, fetchRecords
// - useRecordStore(selectFilteredRecords): filteredRecords
```

**表示条件**:
- `filteredRecords.length < 2` かつ `period === 'all'` → EmptyState「まだ記録が少なすぎます。2件以上記録してください。」
- `filteredRecords.length < 2` かつ `period !== 'all'` → EmptyState「この期間に記録がありません。」
- `filteredRecords.length >= 2` → WeightChart + 期間フィルターボタン

**テストアプローチ**: PATTERN-13（Recharts モック）、Zustand をリセットして各テストを独立させる

---

## LC-14: WeightChart

**種別**: Presentational（純粋表示コンポーネント）

**責務**:
- `records` と `period` を受け取り折れ線グラフを描画する
- PATTERN-12（chartData メモ化）を適用
- `formatXAxisDate(date, period)` で X 軸ラベルをフォーマット

**インターフェース**:
```typescript
interface WeightChartProps {
  records: GrowthRecord[]
  period: Period
}
```

**状態**: なし（副作用なし）

**テストアプローチ**: PATTERN-13（Recharts モック）。`formatXAxisDate` は別途単体テスト

---

## LC-15: TimelinePage

**種別**: Container（データ取得・ページネーション・削除）

**責務**:
- マウント時に `RecordService.getPaginated(0, 50)` と `PhotoService.getAllPhotoIds()` を並列実行
- 「もっと読む」で追加 50 件を累積ロード（PATTERN-01）
- 削除確認ダイアログ経由で `useRecordStore.deleteRecord` を呼び出し、ローカルリストを即時更新

**インターフェース**:
```typescript
// Props: なし
// ローカル状態: page, total, records, photoIdMap, isLoading, isLoadingMore
```

**テストアプローチ**:
- `RecordService.getPaginated` を `vi.spyOn` でスタブ
- 削除後のリスト整合性（records 除去 + total デクリメント）をアサート
- PBT: `fc.array(recordArbitrary)` でページネーション境界（records.length >= total）

---

## LC-16: RecordCard（TimelinePage 内部コンポーネント）

**種別**: Presentational（イベントハンドラはコールバック経由）

**責務**:
- record の日付・体重を表示
- photoId がある場合 PhotoThumbnail を表示
- 編集・削除ボタンのイベントを親に委譲

**インターフェース**:
```typescript
interface RecordCardProps {
  record: GrowthRecord
  photoId: number | undefined
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}
```

**テストアプローチ**: Props を直接渡してボタンのコールバック呼び出しをアサート

---

## LC-17: PhotoGalleryPage

**種別**: Container（写真一覧管理・PhotoModal との連携）

**責務**:
- マウント時に `PhotoService.getAllPhotoIds()` を取得し id 降順ソート
- PhotoThumbnail のタップで `useUIStore.openPhoto(photoId)` を呼び出す
- PhotoModal から `onDeleted` コールバックで削除通知を受け取り `photoIds` を更新

**インターフェース**:
```typescript
// Props: なし
// ローカル状態: photoIds: Array<{id, recordId}>, isLoading
```

**テストアプローチ**:
- `PhotoService.getAllPhotoIds` を `vi.spyOn` でスタブ
- `onDeleted` 呼び出し後に photoIds から対象 id が除去されることをアサート

---

## LC-18: PhotoThumbnail

**種別**: Presentational + 副作用（PATTERN-02）

**責務**:
- マウント時に `PhotoService.getById(photoId)` → ObjectURL を生成して表示
- アンマウント時に `URL.revokeObjectURL` でメモリ解放（PATTERN-02）
- クリック時に `onClick(photoId)` を呼び出す

**インターフェース**:
```typescript
interface PhotoThumbnailProps {
  photoId: number
  onClick: (photoId: number) => void
  alt?: string
}
// ローカル状態: objectUrl, isLoading
```

**テストアプローチ**:
- `URL.createObjectURL` / `URL.revokeObjectURL` をモックして呼び出しをアサート
- `PhotoService.getById` を `vi.spyOn` でスタブ
- アンマウント時の `revokeObjectURL` 呼び出しを確認（PATTERN-02 検証）

---

## LC-19: PhotoModal

**種別**: Container（PATTERN-14 適用・削除フロー管理）

**責務**:
- `useUIStore.activePhotoId` を監視し、変化時に photo・record・objectUrl を取得
- PATTERN-14（ObjectURL ライフサイクル管理）で race condition と cleanup を防ぐ
- 削除確認ダイアログ → `PhotoService.delete` → `closePhoto` → `onDeleted` コールバック

**インターフェース**:
```typescript
interface PhotoModalProps {
  onDeleted: (photoId: number) => void
}
// ローカル状態: photo, record, objectUrl, isLoading
// 依存ストア: useUIStore (activePhotoId, closePhoto, showConfirm, showToast)
```

**テストアプローチ**:
- `activePhotoId` が変化したとき `PhotoService.getById` が呼ばれることをアサート
- 削除フロー: `PhotoService.delete` → `closePhoto` → `onDeleted` の順序をアサート
- アンマウント / activePhotoId=null 時の `revokeObjectURL` 呼び出しを確認

---

## コンポーネント層まとめ（Unit 3）

```
Container層（データ取得・状態管理）
  ├── LC-13: GraphPage
  ├── LC-15: TimelinePage
  ├── LC-17: PhotoGalleryPage
  └── LC-19: PhotoModal

Presentational層（表示・イベント委譲）
  ├── LC-14: WeightChart（副作用なし・useMemo のみ）
  ├── LC-16: RecordCard（純粋・コールバック経由）
  └── LC-18: PhotoThumbnail（PATTERN-02 副作用あり）
```
