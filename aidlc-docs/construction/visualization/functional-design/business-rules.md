# Business Rules — Unit 3: 可視化

---

## 体重グラフ (GraphPage / WeightChart)

### BR-G01: グラフ表示最低件数
- `selectFilteredRecords` の結果が 2 件未満の場合は WeightChart を表示せず `EmptyState` を表示する
- EmptyState メッセージ:
  - フィルターなし（全期間）: 「まだ記録が少なすぎます。2件以上記録してください。」
  - フィルターあり: 「この期間に記録がありません。」

### BR-G02: 期間フィルター
- 選択肢: `all`（全期間）/ `6m`（6ヶ月）/ `3m`（3ヶ月）/ `1m`（1ヶ月）
- GraphPage がボタンを操作 → `useRecordStore.setPeriod(period)` → `selectFilteredRecords` が即座に再計算
- フィルター状態 (`period`) は `useRecordStore` で管理（他のページに移動しても維持される）

### BR-G03: グラフデータ整列
- WeightChart に渡す前に records を date 昇順でソートする
- Recharts は渡した順に描画するため、時系列順が必須

### BR-G04: Y 軸範囲
- `domain={['auto', 'auto']}` で最小値・最大値を Recharts に自動判定させる

### BR-G05: X 軸日付フォーマット
- `period === '1m'` → `MM/DD` 形式
- `period === '3m'` or `'6m'` → `M月` 形式
- `period === 'all'` → `YYYY/M` 形式（年を含める）
- ラベルが多すぎる場合 Recharts の `interval="preserveStartEnd"` で間引く

### BR-G06: Tooltip 表示
- データ点タップ → カスタム Tooltip で「YYYY年M月D日 / X.XX kg」を表示

---

## タイムライン (TimelinePage)

### BR-T01: ページネーション
- 初期表示: `RecordService.getPaginated(0, 50)` で 50 件取得
- 「もっと読む」ボタン押下: `page + 1` で追加 50 件を取得し、既存リストに追記
- `records.length >= total` になったら「もっと読む」ボタンを非表示にする
- PAGE_SIZE = 50 (定数)

### BR-T02: サムネイル表示
- マウント時に `PhotoService.getAllPhotoIds()` を取得し `Map<recordId, photoId>` を構築する
- 各 RecordCard で `photoIdMap.get(record.id)` が存在する場合のみ写真アイコン/サムネイルを表示する
- サムネイル表示は `PhotoThumbnail` コンポーネントを再利用する（遅延ロード対応）

### BR-T03: 記録の編集
- 「編集」ボタン押下 → `navigate('/record?id=' + record.id!)`

### BR-T04: 記録の削除
- 「削除」ボタン押下 → `showConfirm('この記録を削除しますか？', onConfirm)`
- 確認後: `useRecordStore.deleteRecord(id)`（写真 cascade 削除含む）
- 成功後: `records` からそのエントリを除去し、`total` を 1 減算する
- ストアの `records` からも削除されるため、グラフページへの影響は自動的に反映される

### BR-T05: 空状態
- `total === 0`（一件も記録がない）場合に `EmptyState` を表示する
- EmptyState メッセージ: 「まだ記録がありません」/ アクション:「記録を追加」→ `/record`

### BR-T06: 削除後のリスト整合性
- 削除は UI ローカルの `records` 配列からも即時除去する（再取得なし）
- `total` を手動でデクリメントする

---

## 写真一覧 (PhotoGalleryPage / PhotoThumbnail / PhotoModal)

### BR-P01: 写真の取得と表示順
- `PhotoService.getAllPhotoIds()` で全写真の `{id, recordId}` を取得
- `id` の降順でソートする（自動採番のため id が大きい = 新しい）
- 3 列グリッドでサムネイル表示する

### BR-P02: PhotoThumbnail の ObjectURL 管理（PATTERN-02 準拠）
- マウント時: `PhotoService.getById(photoId)` → `toObjectURL` → 表示
- アンマウント時: `URL.revokeObjectURL(objectUrl)` で解放する
- ロード中はプレースホルダー（グレー背景）を表示する

### BR-P03: PhotoModal の開閉
- `PhotoThumbnail` クリック → `useUIStore.openPhoto(photoId)` → `PhotoModal` が表示される
- `PhotoModal` 外部クリック / 閉じるボタン → `closePhoto()`
- `Escape` キーで閉じる

### BR-P04: PhotoModal の表示内容
- 拡大写真（フル表示）
- 紐づく記録の日付・体重（`RecordService.getById(photo.recordId)` で取得）
- 削除ボタン

### BR-P05: 写真の削除（写真のみ・記録は残す）
- 削除ボタン押下 → `showConfirm('この写真を削除しますか？', onConfirm)`
- 確認後:
  1. `PhotoService.delete(activePhotoId)` で DB から削除
  2. `URL.revokeObjectURL(objectUrl)` で ObjectURL 解放
  3. `closePhoto()`
  4. `PhotoGalleryPage` の `photoIds` からその ID を除去（コールバック経由）
- `showToast('写真を削除しました', 'success')`

### BR-P06: 写真が0件の場合
- `photoIds.length === 0` のとき `EmptyState` を表示する
- メッセージ: 「写真がありません」/ 説明:「記録に写真を添付してみましょう」

---

## 共通ルール（Unit 2 継承）

- 全ページで `EmptyState` / `LoadingSpinner` を使用する（Unit 2 実装済み）
- `showToast` / `showConfirm` は `useUIStore` 経由（Unit 2 実装済み）
- deleteRecord によりストアの records が更新され、GraphPage の `selectFilteredRecords` も自動的に反映される
