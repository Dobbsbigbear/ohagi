# Domain Entities — Unit 3: 可視化

## コンポーネント階層

```
App.tsx（Unit 2 定義済み）
└── AppLayout
    └── <Outlet />
          ├── GraphPage          ( /graph )
          │     └── WeightChart
          ├── TimelinePage       ( /timeline )
          │     └── RecordCard[] (内部コンポーネント)
          └── PhotoGalleryPage   ( /photos )
                ├── PhotoThumbnail[]
                └── PhotoModal   (useUIStore.activePhotoId が非 null のとき表示)
```

---

## コンポーネント別 Props / State

### GraphPage

```typescript
// Props: なし
// Local State:
interface GraphPageState {
  // period は useRecordStore.period を使用（グローバルで共有）
}

// 依存ストア:
// - useRecordStore: records, period, setPeriod, fetchRecords
// - useRecordStore(selectFilteredRecords): 表示対象レコード
```

---

### WeightChart

```typescript
interface WeightChartProps {
  records: GrowthRecord[]    // filteredRecords を受け取る（ページが責務を持つ）
}
// State: なし（Pure presentational component）

// 表示条件:
// records.length < 2 → EmptyState「記録が少なすぎます」
// records.length >= 2 → Recharts LineChart
```

**Recharts 構成**:
```typescript
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={chartData}>
    <XAxis dataKey="date" tickFormatter={formatXAxisDate} />
    <YAxis domain={['auto', 'auto']} unit="kg" />
    <Tooltip content={<CustomTooltip />} />
    <Line type="monotone" dataKey="weightKg" dot={false} />
  </LineChart>
</ResponsiveContainer>
```

**chartData 変換**:
```typescript
const chartData = records
  .slice()
  .sort((a, b) => a.date.localeCompare(b.date))  // 昇順（グラフは時系列）
  .map(r => ({ date: r.date, weightKg: r.weightKg }))
```

**X 軸日付フォーマット（期間別）**:
| period | フォーマット | 例 |
|-------|------------|---|
| `1m` | MM/DD | 06/15 |
| `3m` | M月 | 6月 |
| `6m` | M月 | 6月 |
| `all` | YYYY/M | 2024/6 |

---

### TimelinePage

```typescript
// Props: なし
// Local State:
interface TimelinePageState {
  page: number                 // 現在のページ（0始まり）
  total: number                // 全件数
  records: GrowthRecord[]      // 累積ロード済みレコード
  photoIdMap: Map<number, number>  // recordId → photoId（サムネイル用）
  isLoading: boolean
  isLoadingMore: boolean
}

// 依存ストア:
// - useRecordStore: deleteRecord（削除操作）
// - useUIStore: showConfirm（削除確認ダイアログ）

// マウント時:
// 1. RecordService.getPaginated(0, PAGE_SIZE) → records, total を初期化
// 2. PhotoService.getAllPhotoIds() → Map<recordId, photoId> を構築
```

**RecordCard（内部コンポーネント）**:
```typescript
interface RecordCardProps {
  record: GrowthRecord
  photoId: number | undefined  // photoIdMap から取得
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}
```

---

### PhotoThumbnail

```typescript
interface PhotoThumbnailProps {
  photoId: number
  onClick: (photoId: number) => void
  alt?: string
}

// Local State:
interface PhotoThumbnailState {
  objectUrl: string | null
  isLoading: boolean
}

// マウント時: PhotoService.getById(photoId) → toObjectURL → setObjectUrl
// アンマウント時: URL.revokeObjectURL(objectUrl)  ← PATTERN-02
```

---

### PhotoGalleryPage

```typescript
// Props: なし
// Local State:
interface PhotoGalleryPageState {
  photoIds: Array<{ id: number; recordId: number }>
  isLoading: boolean
}

// 依存ストア:
// - useUIStore: openPhoto（PhotoThumbnail タップ時）, activePhotoId（PhotoModal 表示判定）

// マウント時: PhotoService.getAllPhotoIds() → id 降順ソート → setPhotoIds
// PhotoModal が写真を削除したら: 削除された photoId を photoIds から除去
```

---

### PhotoModal

```typescript
// Props: なし（useUIStore.activePhotoId から読み取る）
// Local State:
interface PhotoModalState {
  photo: Photo | null
  record: GrowthRecord | null
  objectUrl: string | null
  isLoading: boolean
}

// 依存ストア:
// - useUIStore: activePhotoId, closePhoto, showConfirm, showToast
// - useRecordStore: (直接参照せず RecordService 呼び出し)

// activePhotoId 変化時:
// 1. PhotoService.getById(activePhotoId) → photo
// 2. RecordService.getById(photo.recordId) → record
// 3. PhotoService.toObjectURL(photo) → objectUrl
// activePhotoId が null になったとき: URL.revokeObjectURL(objectUrl)

// 削除フロー:
// showConfirm → confirmed → PhotoService.delete(activePhotoId)
//             → revokeObjectURL → closePhoto
//             → PhotoGalleryPage に削除を通知（コールバック経由）
```

---

## 状態フロー概要

```
useRecordStore.records + period
  → selectFilteredRecords
    → WeightChart (props として渡す)

RecordService.getPaginated(page, 50)
  → TimelinePage.records (累積)

PhotoService.getAllPhotoIds()
  → TimelinePage.photoIdMap (recordId → photoId)
  → PhotoGalleryPage.photoIds (id 降順)

useUIStore.activePhotoId
  → PhotoModal の表示/非表示
  → PhotoModal が PhotoService.getById で写真を取得
```
