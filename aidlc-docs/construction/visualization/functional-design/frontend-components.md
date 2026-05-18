# Frontend Components — Unit 3: 可視化

---

## 1. GraphPage

**ファイル**: `client/src/pages/GraphPage.tsx`

### Props
なし

### 依存ストア
```typescript
const records = useRecordStore(s => s.records)
const period = useRecordStore(s => s.period)
const setPeriod = useRecordStore(s => s.setPeriod)
const fetchRecords = useRecordStore(s => s.fetchRecords)
const filteredRecords = useRecordStore(selectFilteredRecords)
```

### マウント処理
```typescript
useEffect(() => {
  if (records.length === 0) fetchRecords()
}, [])
```

### UI 構成
```
GraphPage
  ├── ページタイトル「体重グラフ」
  ├── 期間フィルターボタン群
  │     ├── 「全期間」(period === 'all')
  │     ├── 「6ヶ月」(period === '6m')
  │     ├── 「3ヶ月」(period === '3m')
  │     └── 「1ヶ月」(period === '1m')
  └── WeightChart（filteredRecords を渡す）
```

### 期間フィルターボタン
- アクティブなボタン: 塗りつぶし（primary color）
- 非アクティブ: アウトラインのみ
- タップ時: `setPeriod(period)`
- `data-testid="period-{value}"` (例: `period-all`, `period-1m`)

### 表示条件
- `filteredRecords.length < 2` → WeightChart の代わりに EmptyState を表示
  - `period === 'all'` → 「まだ記録が少なすぎます。2件以上記録してください。」
  - それ以外 → 「この期間に記録がありません。」

---

## 2. WeightChart

**ファイル**: `client/src/components/features/WeightChart.tsx`

### Props
```typescript
interface WeightChartProps {
  records: GrowthRecord[]
  period: Period  // X軸フォーマットの判定に使用
}
```

### State
なし（Pure presentational component）

### chartData 変換
```typescript
const chartData = records
  .slice()
  .sort((a, b) => a.date.localeCompare(b.date))
  .map(r => ({ date: r.date, weightKg: r.weightKg }))
```

### Recharts 構成
```tsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={chartData}>
    <XAxis
      dataKey="date"
      tickFormatter={(date) => formatXAxisDate(date, period)}
      interval="preserveStartEnd"
    />
    <YAxis domain={['auto', 'auto']} unit="kg" />
    <Tooltip content={<CustomTooltip />} />
    <Line type="monotone" dataKey="weightKg" dot={false} stroke="#4f46e5" />
  </LineChart>
</ResponsiveContainer>
```

### formatXAxisDate（ヘルパー関数）
```typescript
// period === '1m' → 'MM/DD'  例: 06/15
// period === '3m' or '6m' → 'M月'  例: 6月
// period === 'all' → 'YYYY/M'  例: 2024/6
```

### CustomTooltip
```typescript
// payload[0].payload.date, payload[0].payload.weightKg を使用
// 表示: 「YYYY年M月D日 / X.XX kg」
// active && payload?.length > 0 のときのみ表示
```

---

## 3. TimelinePage

**ファイル**: `client/src/pages/TimelinePage.tsx`

### Props
なし

### Local State
```typescript
const [page, setPage] = useState(0)
const [total, setTotal] = useState(0)
const [records, setRecords] = useState<GrowthRecord[]>([])
const [photoIdMap, setPhotoIdMap] = useState<Map<number, number>>(new Map())
const [isLoading, setIsLoading] = useState(true)
const [isLoadingMore, setIsLoadingMore] = useState(false)
```

### 依存ストア
```typescript
const deleteRecord = useRecordStore(s => s.deleteRecord)
const { showConfirm } = useUIStore()
```

### 定数
```typescript
const PAGE_SIZE = 50
```

### マウント処理
```typescript
useEffect(() => {
  Promise.all([
    RecordService.getPaginated(0, PAGE_SIZE),
    PhotoService.getAllPhotoIds(),
  ]).then(([{ records, total }, photos]) => {
    setRecords(records)
    setTotal(total)
    setPhotoIdMap(new Map(photos.map(p => [p.recordId, p.id])))
    setIsLoading(false)
  })
}, [])
```

### UI 構成
```
TimelinePage
  ├── ページタイトル「タイムライン」
  ├── LoadingSpinner（isLoading 中）
  ├── EmptyState（total === 0）
  │     └── メッセージ:「まだ記録がありません」
  │     └── アクション:「記録を追加」→ /record
  ├── RecordCard[]（records をマッピング）
  │     └── photoId = photoIdMap.get(record.id)
  ├── 「もっと読む」ボタン（records.length < total のとき表示）
  └── LoadingSpinner（isLoadingMore 中）
```

### 「もっと読む」ハンドラー
```typescript
const handleLoadMore = async () => {
  setIsLoadingMore(true)
  const nextPage = page + 1
  const { records: more } = await RecordService.getPaginated(nextPage, PAGE_SIZE)
  setRecords(prev => [...prev, ...more])
  setPage(nextPage)
  setIsLoadingMore(false)
}
```

### 削除ハンドラー
```typescript
const handleDelete = (id: number) => {
  showConfirm('この記録を削除しますか？', async () => {
    await deleteRecord(id)
    setRecords(prev => prev.filter(r => r.id !== id))
    setTotal(prev => prev - 1)
  })
}
```

---

## 4. RecordCard（TimelinePage 内部コンポーネント）

**定義場所**: `TimelinePage.tsx` 内部（または同ファイル内のローカルコンポーネント）

### Props
```typescript
interface RecordCardProps {
  record: GrowthRecord
  photoId: number | undefined
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}
```

### UI 構成
```
RecordCard
  ├── 左側: PhotoThumbnail（photoId あり）or 写真なしプレースホルダー
  ├── 中央
  │     ├── 日付（YYYY年M月D日形式）
  │     └── 体重（X.XX kg）
  └── 右側
        ├── 「編集」ボタン → onEdit(record.id!)
        └── 「削除」ボタン → onDelete(record.id!)
```

### data-testid
- `data-testid="record-card-{id}"`
- `data-testid="edit-button-{id}"`
- `data-testid="delete-button-{id}"`

---

## 5. PhotoGalleryPage

**ファイル**: `client/src/pages/PhotoGalleryPage.tsx`

### Props
なし

### Local State
```typescript
const [photoIds, setPhotoIds] = useState<Array<{ id: number; recordId: number }>>([])
const [isLoading, setIsLoading] = useState(true)
```

### 依存ストア
```typescript
const { openPhoto, activePhotoId } = useUIStore()
```

### マウント処理
```typescript
useEffect(() => {
  PhotoService.getAllPhotoIds().then(photos => {
    const sorted = [...photos].sort((a, b) => b.id - a.id)  // id 降順
    setPhotoIds(sorted)
    setIsLoading(false)
  })
}, [])
```

### 写真削除コールバック
```typescript
const handlePhotoDeleted = (deletedId: number) => {
  setPhotoIds(prev => prev.filter(p => p.id !== deletedId))
}
```

### UI 構成
```
PhotoGalleryPage
  ├── ページタイトル「写真一覧」
  ├── LoadingSpinner（isLoading 中）
  ├── EmptyState（photoIds.length === 0）
  │     └── メッセージ:「写真がありません」
  │     └── 説明:「記録に写真を添付してみましょう」
  ├── 3列グリッド
  │     └── PhotoThumbnail[]（photoIds をマッピング）
  │           └── onClick={(id) => openPhoto(id)}
  └── PhotoModal（activePhotoId !== null のとき表示）
        └── onDeleted={handlePhotoDeleted}
```

---

## 6. PhotoThumbnail

**ファイル**: `client/src/components/features/PhotoThumbnail.tsx`

### Props
```typescript
interface PhotoThumbnailProps {
  photoId: number
  onClick: (photoId: number) => void
  alt?: string
}
```

### Local State
```typescript
const [objectUrl, setObjectUrl] = useState<string | null>(null)
const [isLoading, setIsLoading] = useState(true)
```

### マウント / アンマウント処理（PATTERN-02）
```typescript
useEffect(() => {
  let url: string | null = null
  PhotoService.getById(photoId).then(photo => {
    url = URL.createObjectURL(photo.blob)
    setObjectUrl(url)
    setIsLoading(false)
  })
  return () => {
    if (url) URL.revokeObjectURL(url)
  }
}, [photoId])
```

### UI 構成
```
PhotoThumbnail（タップ可能）
  ├── isLoading: グレー背景プレースホルダー（animate-pulse）
  └── 読み込み完了: <img src={objectUrl} alt={alt} />
```

### スタイル
- 正方形（aspect-ratio: 1/1）
- object-fit: cover
- cursor: pointer
- `data-testid="photo-thumbnail-{photoId}"`

---

## 7. PhotoModal

**ファイル**: `client/src/components/features/PhotoModal.tsx`

### Props
```typescript
interface PhotoModalProps {
  onDeleted: (photoId: number) => void
}
```

### Local State
```typescript
const [photo, setPhoto] = useState<Photo | null>(null)
const [record, setRecord] = useState<GrowthRecord | null>(null)
const [objectUrl, setObjectUrl] = useState<string | null>(null)
const [isLoading, setIsLoading] = useState(false)
```

### 依存ストア
```typescript
const { activePhotoId, closePhoto, showConfirm, showToast } = useUIStore()
```

### activePhotoId 変化時の処理
```typescript
useEffect(() => {
  if (activePhotoId === null) {
    if (objectUrl) URL.revokeObjectURL(objectUrl)  // cleanup
    setPhoto(null); setRecord(null); setObjectUrl(null)
    return
  }
  setIsLoading(true)
  Promise.all([
    PhotoService.getById(activePhotoId),
  ]).then(async ([p]) => {
    const r = await RecordService.getById(p.recordId)
    const url = URL.createObjectURL(p.blob)
    setPhoto(p); setRecord(r); setObjectUrl(url)
    setIsLoading(false)
  })
}, [activePhotoId])
```

### 削除ハンドラー
```typescript
const handleDelete = () => {
  if (!activePhotoId) return
  showConfirm('この写真を削除しますか？', async () => {
    await PhotoService.delete(activePhotoId)
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    const deletedId = activePhotoId
    closePhoto()
    onDeleted(deletedId)
    showToast('写真を削除しました', 'success')
  })
}
```

### UI 構成
```
PhotoModal（activePhotoId !== null のとき表示）
  ├── オーバーレイ（外部クリック → closePhoto）
  └── モーダルコンテンツ
        ├── 閉じるボタン（X）→ closePhoto()
        ├── LoadingSpinner（isLoading 中）
        ├── 拡大写真（<img src={objectUrl} />）
        ├── 記録情報
        │     ├── 日付（record.date を YYYY年M月D日 に変換）
        │     └── 体重（record.weightKg + ' kg'）
        └── 「この写真を削除」ボタン → handleDelete()
```

### Escape キーハンドラー
```typescript
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && activePhotoId !== null) closePhoto()
  }
  document.addEventListener('keydown', handler)
  return () => document.removeEventListener('keydown', handler)
}, [activePhotoId])
```

### アクセシビリティ
- `role="dialog"`, `aria-modal="true"`
- `aria-label="写真詳細"`
- `data-testid="photo-modal"`

---

## コンポーネント間依存関係まとめ

```
GraphPage
  └── WeightChart (records, period を props で渡す)

TimelinePage
  └── RecordCard[] (record, photoId, onEdit, onDelete を props で渡す)
        └── PhotoThumbnail (photoId, onClick を props で渡す)

PhotoGalleryPage
  ├── PhotoThumbnail[] (photoId, onClick を props で渡す)
  └── PhotoModal (onDeleted コールバックを props で渡す)
        ← useUIStore.activePhotoId で表示制御
```
