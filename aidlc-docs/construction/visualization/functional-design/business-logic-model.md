# Business Logic Model — Unit 3: 可視化

---

## Journey 3a: グラフ閲覧フロー

### トリガー
- BottomNav「グラフ」タブをタップ → `/graph` に遷移

### ステップ

```
1. GraphPage マウント
   └── useRecordStore.records が空の場合: fetchRecords() を呼び出す
       └── RecordService.getPaginated(0, 1000) → useRecordStore.records に格納

2. selectFilteredRecords でフィルタリング
   └── period = 'all'（初回は全期間）
   └── filterByPeriod(records, 'all') → 全レコードを返す

3. WeightChart の表示判定（BR-G01）
   ├── filteredRecords.length < 2
   │     └── EmptyState を表示（「まだ記録が少なすぎます。2件以上記録してください。」）
   └── filteredRecords.length >= 2
         └── WeightChart を表示

4. WeightChart レンダリング
   └── chartData = filteredRecords
         .slice()
         .sort((a, b) => a.date.localeCompare(b.date))  // 昇順（BR-G03）
         .map(r => ({ date: r.date, weightKg: r.weightKg }))
   └── Recharts LineChart に chartData を渡す
   └── XAxis: formatXAxisDate(date, period) で期間別フォーマット（BR-G05）
   └── YAxis: domain={['auto', 'auto']}（BR-G04）
```

### 期間フィルター変更フロー

```
ユーザーが期間ボタンをタップ（例: '3m'）
  └── GraphPage: setPeriod('3m')
        └── useRecordStore.period = '3m'
        └── selectFilteredRecords が再計算（Zustand selector）
              └── filterByPeriod(records, '3m') → 直近3ヶ月のレコード
              └── WeightChart が新しい filteredRecords で再レンダリング
              └── XAxis フォーマットが 'M月' 形式に変わる（BR-G05）

フィルター後の件数が 1 件以下の場合（BR-G01）
  └── EmptyState:「この期間に記録がありません。」
```

### Tooltip 表示フロー（BR-G06）

```
ユーザーがデータ点をタップ
  └── Recharts が CustomTooltip を呼び出す
        └── payload[0].payload.date, payload[0].payload.weightKg を取得
        └── 「YYYY年M月D日 / X.XX kg」形式で表示
```

---

## Journey 3b: タイムライン閲覧・削除フロー

### トリガー
- BottomNav「タイムライン」タブをタップ → `/timeline` に遷移

### 初期ロードフロー

```
1. TimelinePage マウント
   ├── RecordService.getPaginated(0, 50) を呼び出す（BR-T01）
   │     └── { records: GrowthRecord[], total: number } を取得
   │     └── page = 0, records = 取得結果, total = 全件数
   │
   └── PhotoService.getAllPhotoIds() を呼び出す（BR-T02）
         └── Array<{ id: number, recordId: number }> を取得
         └── photoIdMap = new Map(photos.map(p => [p.recordId, p.id]))

2. レンダリング
   ├── total === 0 の場合（BR-T05）
   │     └── EmptyState:「まだ記録がありません」/ アクション:「記録を追加」→ /record
   │
   └── total > 0 の場合
         └── RecordCard[] をレンダリング
               └── 各 card: photoId = photoIdMap.get(record.id)
               └── photoId あり → PhotoThumbnail（サムネイル表示）
               └── photoId なし → サムネイルなし
```

### 「もっと読む」フロー（BR-T01）

```
ユーザーが「もっと読む」ボタンをタップ
  └── isLoadingMore = true
  └── RecordService.getPaginated(page + 1, 50) を呼び出す
        └── 取得結果を既存 records に追記（concat）
        └── page = page + 1
        └── isLoadingMore = false

records.length >= total の場合
  └── 「もっと読む」ボタンを非表示にする
```

### 記録の編集フロー（BR-T03）

```
RecordCard の「編集」ボタンをタップ
  └── navigate('/record?id=' + record.id)
        └── RecordFormPage が編集モードで開く（PATTERN-10）
```

### 記録の削除フロー（BR-T04, BR-T06）

```
RecordCard の「削除」ボタンをタップ
  └── showConfirm('この記録を削除しますか？', onConfirm)
        └── ConfirmDialog 表示

ユーザーが「OK」をタップ
  └── useRecordStore.deleteRecord(id)
        └── RecordService.delete(id) → DB から削除
        └── PhotoService.deleteByRecordId(id) → 関連写真も削除（cascade）
        └── useRecordStore.records から該当レコードを除去

TimelinePage 側の即時更新（BR-T06）
  └── records = records.filter(r => r.id !== id)  // UI ローカルリストから除去
  └── total = total - 1                            // 件数を手動デクリメント
  └── （再取得なし — ストアと UI の両方で即時反映）
```

---

## Journey 3c: 写真ギャラリー・モーダル・削除フロー

### トリガー
- BottomNav「写真」タブをタップ → `/photos` に遷移

### 初期ロードフロー

```
1. PhotoGalleryPage マウント
   └── PhotoService.getAllPhotoIds() を呼び出す（BR-P01）
         └── Array<{ id: number, recordId: number }> を取得
         └── id 降順ソート（新しい順）
         └── photoIds = ソート済み配列

2. レンダリング
   ├── photoIds.length === 0 の場合（BR-P06）
   │     └── EmptyState:「写真がありません」
   │           └── 説明:「記録に写真を添付してみましょう」
   │
   └── photoIds.length > 0 の場合
         └── 3列グリッドで PhotoThumbnail[] をレンダリング
```

### PhotoThumbnail ObjectURL ロードフロー（BR-P02, PATTERN-02）

```
PhotoThumbnail マウント
  └── isLoading = true, プレースホルダー表示（グレー背景）
  └── PhotoService.getById(photoId) を呼び出す
        └── Photo オブジェクト取得
        └── URL.createObjectURL(photo.blob) → objectUrl
        └── setObjectUrl(objectUrl)
        └── isLoading = false

PhotoThumbnail アンマウント
  └── URL.revokeObjectURL(objectUrl)  // メモリリーク防止
```

### 写真モーダル開閉フロー（BR-P03）

```
PhotoThumbnail をタップ
  └── onClick(photoId)
        └── PhotoGalleryPage: useUIStore.openPhoto(photoId)
              └── useUIStore.activePhotoId = photoId
              └── PhotoModal が表示される（activePhotoId 非 null）

PhotoModal 内部:
  activePhotoId 変化を useEffect で監視
  └── PhotoService.getById(activePhotoId) → photo
  └── RecordService.getById(photo.recordId) → record  （BR-P04）
  └── PhotoService.toObjectURL(photo) → objectUrl

PhotoModal 閉じる（BR-P03）
  ├── 外部クリック → closePhoto()
  ├── 閉じるボタン → closePhoto()
  └── Escape キー → closePhoto()

closePhoto() 実行時
  └── URL.revokeObjectURL(objectUrl)  // ObjectURL 解放
  └── useUIStore.activePhotoId = null
```

### 写真削除フロー（BR-P05）

```
PhotoModal の「削除」ボタンをタップ
  └── showConfirm('この写真を削除しますか？', onConfirm)
        └── ConfirmDialog 表示

ユーザーが「OK」をタップ
  1. PhotoService.delete(activePhotoId) → DB から写真を削除
  2. URL.revokeObjectURL(objectUrl) → ObjectURL 解放
  3. closePhoto() → useUIStore.activePhotoId = null
  4. PhotoGalleryPage へのコールバック実行
       └── photoIds = photoIds.filter(p => p.id !== activePhotoId)
  5. showToast('写真を削除しました', 'success')
```

---

## ストア間の依存関係まとめ

```
useRecordStore.records + period
  ─── selectFilteredRecords ──→ GraphPage → WeightChart

useRecordStore.deleteRecord(id)
  ─── records から除去 ──→ selectFilteredRecords 再計算（GraphPage 自動更新）
  ─── PhotoService.deleteByRecordId ──→ 関連写真も cascade 削除

useUIStore.activePhotoId
  ─── non-null ──→ PhotoModal 表示
  ─── null     ──→ PhotoModal 非表示
```
