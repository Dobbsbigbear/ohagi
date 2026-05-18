# コンポーネントメソッド定義

> 注意: 詳細なビジネスロジックは Functional Design（コンストラクションフェーズ）で定義する。
> ここでは高レベルのインターフェース・Props・主要処理フローを定義する。

---

## Pages

### HomePage

```typescript
// Props: なし（ルートコンポーネント）

// 主要処理フロー
// 1. マウント時に useProfileStore.fetchProfile() と useRecordStore.fetchRecords() を呼ぶ
// 2. 最新記録（records[0]）から最新体重・最新写真を取得して表示
// 3. 記録0件の場合は EmptyState を表示
```

### RecordFormPage

```typescript
// Props（URLパラメータ経由）:
//   mode: 'create' | 'edit'  — useParams で判定
//   id?: string              — 編集時のみ

// 主要処理フロー（新規）
// 1. フォーム初期値をセット（date=now, weightKg='', notes=''）
// 2. WeightInput・DateTimePicker・PhotoPicker を表示
// 3. 送信時: validateWeight() → addRecord() → 写真があれば PhotoService.create() × 枚数
// 4. 保存成功 → useUIStore.showToast('保存しました') → navigate('/timeline')

// 主要処理フロー（編集）
// 1. RecordService.getById(id) で既存データ取得して初期値セット
// 2. 既存写真を PhotoService.getByRecordId(id) で取得して表示
// 3. 送信時: validateWeight() → updateRecord() → 新規写真追加
// 4. 保存成功 → showToast → navigate('/timeline')
```

### TimelinePage

```typescript
// Props: なし

// 主要処理フロー
// 1. useRecordStore.fetchRecords() で記録取得
// 2. records を TimelineCard に渡して一覧レンダリング
// 3. 削除: useUIStore.showConfirm() → 確認後 deleteRecord(id)
// 4. 編集: navigate('/records/:id/edit')
```

### GraphPage

```typescript
// Props: なし

// 主要処理フロー
// 1. useRecordStore の records と period を参照
// 2. PeriodFilter で period 変更 → useRecordStore.setPeriod()
// 3. records < 2件の場合は EmptyState 表示
// 4. WeightChart に records と period を渡す
```

### PhotoGalleryPage

```typescript
// Props: なし

// 主要処理フロー
// 1. PhotoService.getAllPhotoIds() で全写真IDを取得
// 2. 各 id を PhotoThumbnail に渡してグリッド表示
// 3. クリック → useUIStore.openPhoto(id) → PhotoModal 表示
// 4. 削除: showConfirm → PhotoService.delete(id) → 一覧更新
```

### ProfilePage

```typescript
// Props: なし

// 主要処理フロー
// 1. useProfileStore.fetchProfile() で取得・フォームに初期値セット
// 2. 送信時: validateProfileData() → saveProfile(data)
// 3. 保存成功 → showToast('保存しました')
```

---

## Feature Components

### WeightChart

```typescript
interface WeightChartProps {
  records: GrowthRecord[];
  period: PeriodFilter;
}

// 処理フロー
// 1. records を period でフィルタリング
// 2. Recharts LineChart に { date, weightKg } の配列を渡す
// 3. CustomTooltip でタップ時に日付・体重を表示
```

### PhotoPicker

```typescript
interface PhotoPickerProps {
  onPhotosSelected: (photos: CompressedPhoto[]) => void;
  maxCount?: number;  // デフォルト5
}

// 処理フロー
// 1. <input type="file" accept="image/*" multiple> でファイル選択
// 2. 各ファイルを compressImage() で2MB以内に圧縮
// 3. 圧縮済みファイルをプレビュー表示
// 4. onPhotosSelected コールバックで親に通知
// 5. maxCount 超過時はエラーメッセージ表示
```

### WeightInput

```typescript
interface WeightInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

// バリデーション（詳細は Functional Design で定義）
// - 数値であること
// - 0.01 〜 99.99 の範囲
// - 小数点2桁まで
```

### TimelineCard

```typescript
interface TimelineCardProps {
  record: GrowthRecord;
  onEdit: () => void;
  onDelete: () => void;
}

// 表示内容: 記録日・体重・メモ冒頭50文字・サムネイル（最初の1枚）
// 操作: 編集ボタン・削除ボタン
```

### PhotoModal

```typescript
interface PhotoModalProps {
  photoId: number;
  record: GrowthRecord;
  onDelete: () => void;
  onClose: () => void;
}

// 処理フロー
// 1. PhotoService.getById(photoId) で写真取得
// 2. toObjectURL() で表示用URL生成（メモリリークを防ぐため unmount 時に revoke）
// 3. 削除ボタン → showConfirm → PhotoService.delete → onDelete コールバック
```

---

## UI Components

### ConfirmDialog

```typescript
interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}
```

### Toast

```typescript
interface ToastProps {
  message: string;
  type: 'success' | 'error';
}
// 3秒後に自動で非表示
```

### EmptyState

```typescript
interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
```

### ErrorBoundary

```typescript
// クラスコンポーネント（React Error Boundary の仕様上）
// componentDidCatch: エラーをコンソールに記録
// render: 本番環境では汎用エラーメッセージのみ表示（スタックトレース非表示）
```

---

## Utils

### validators.ts

```typescript
function validateWeight(value: string): string | null
// 正常: null を返す
// エラー: エラーメッセージ文字列を返す

function validateProfileData(data: Partial<Profile>): Record<string, string>
// エラーフィールド名 → エラーメッセージのマップを返す
```

### dateUtils.ts

```typescript
function formatDate(date: Date): string            // 'YYYY年MM月DD日'
function formatDateTime(date: Date): string        // 'YYYY年MM月DD日 HH:mm'
function filterByPeriod(records: GrowthRecord[], period: PeriodFilter): GrowthRecord[]
```
