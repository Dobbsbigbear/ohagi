# NFR デザインパターン — Unit 2: コアUI

Unit 1 で確立した PATTERN-01〜06 を継承しつつ、コアUI 層に特有のパターンを追加定義する。

---

## 継承パターン（Unit 1 定義済み）

| パターン | Unit 2 での適用 |
|---------|---------------|
| PATTERN-02: ObjectURL 遅延ロード + Cleanup | RecordFormPage の既存・新規写真プレビュー管理 |
| PATTERN-03: ストレージクォータ監視 | AppLayout の初回マウント時に checkStorageQuota() 実行 |
| PATTERN-04: サービス層エラーラッピング | RecordFormPage が PhotoService を直接呼ぶ箇所で適用 |
| PATTERN-05: Input Validation ゲート | RecordFormPage.handleSubmit, ProfilePage.handleSubmit |
| PATTERN-06: Zustand Selector | 全ページが useRecordStore / useProfileStore / useUIStore を selector 経由で購読 |

---

## PATTERN-07: Controlled Form パターン（フォーム状態管理）

### 目的
フォームの全入力値をコンポーネント state で管理し、バリデーション・送信フローを予測可能にする。

### 適用箇所
- `RecordFormPage`（date / weightKg / notes / 写真群）
- `ProfilePage`（name / birthDate）

### 設計

```
[ユーザー入力]
  → onChange → ローカル state 更新（バリデーションエラーをクリア）
  → onSubmit → validateXxx() → エラーがあれば state に表示 → 送信中断
              → 正常 → isSubmitting = true → サービス呼び出し
              → 完了 → navigate / toast → isSubmitting = false
```

### WeightInput との連携

```typescript
// RecordFormPage
const [weightKg, setWeightKg] = useState('')
const [weightError, setWeightError] = useState<string | null>(null)

<WeightInput
  value={weightKg}
  onChange={(v) => { setWeightKg(v); setWeightError(null) }}  // 入力中はエラーをリセット
  error={weightError}
/>

// onSubmit
const error = validateWeight(weightKg)
if (error) { setWeightError(error); return }
```

---

## PATTERN-08: 送信ゲートパターン（多重サブミット防止）

### 目的
フォーム送信中のボタン連打・多重リクエストを防ぎ、UI の整合性を保つ。

### 適用箇所
- `RecordFormPage`（保存ボタン）
- `ProfilePage`（保存ボタン）

### 設計

```typescript
const [isSubmitting, setIsSubmitting] = useState(false)

const handleSubmit = async () => {
  if (isSubmitting) return          // 多重サブミット防止
  setIsSubmitting(true)
  try {
    // ...非同期処理...
  } finally {
    setIsSubmitting(false)          // 必ず false に戻す（REL-04）
  }
}

// UI
<button
  onClick={handleSubmit}
  disabled={isSubmitting}           // ボタンを無効化
>
  {isSubmitting ? <LoadingSpinner size="sm" /> : '保存'}
</button>
```

---

## PATTERN-09: 写真プレビュー差分管理パターン（ObjectURL + 編集モード）

### 目的
RecordFormPage の編集モードで既存写真と新規写真を並列管理し、変更差分だけを保存時に適用する。

### 適用箇所
- `RecordFormPage`（編集モード）

### 設計（3層の写真状態）

```
existingPhotos: Photo[]      ← DB から取得した既存写真
  existingPhotoUrls: string[] ← 既存写真の ObjectURL（revoke 対象）
  photosToDelete: number[]    ← 削除予定の既存写真 ID

newFiles: File[]              ← 新規追加ファイル（未保存）
  newPreviewUrls: string[]    ← 新規ファイルの ObjectURL（revoke 対象）

表示: existingPhotos.filter(p => !photosToDelete.includes(p.id!)) + newPreviewUrls
```

### 保存時の差分適用

```
保存ボタン押下
  Step 1: photosToDelete の各 id → PhotoService.delete(id)
  Step 2: newFiles の各 file → compressImage → PhotoService.create(recordId, buffer, type)
  Step 3: RecordService.update(id, { date, weightKg, notes })
  Step 4: navigate('/timeline')
```

### クリーンアップ

```typescript
useEffect(() => {
  return () => {
    existingPhotoUrls.forEach(URL.revokeObjectURL)   // PATTERN-02 準拠
    newPreviewUrls.forEach(URL.revokeObjectURL)
  }
}, [])
```

---

## PATTERN-10: URL ベースモード検出パターン（ルーティング）

### 目的
同一コンポーネントを新規/編集の両モードで使用し、URL パラメータでモードを判別する。

### 適用箇所
- `RecordFormPage`（`/record` vs `/record?id=123`）

### 設計

```typescript
const [searchParams] = useSearchParams()
const editId = searchParams.get('id')   // null = 新規、'123' = 編集
const isEditMode = editId !== null

// 編集モードのみ実行するデータロード
useEffect(() => {
  if (!isEditMode) return
  const loadData = async () => {
    setIsLoading(true)
    try {
      const record = await RecordService.getById(Number(editId))
      if (!record) { navigate('/', { replace: true }); return }
      // フォームに既存データをセット
      setDate(record.date)
      setWeightKg(String(record.weightKg))
      setNotes(record.notes ?? '')
      // 写真のロード
      const photos = await PhotoService.getByRecordId(record.id!)
      setExistingPhotos(photos)
      setExistingPhotoUrls(photos.map(PhotoService.toObjectURL))
    } finally {
      setIsLoading(false)
    }
  }
  loadData()
}, [editId])
```

---

## PATTERN-11: BottomNav アクティブ検出パターン（ナビゲーション）

### 目的
現在の URL パスに基づいてアクティブタブを決定し、一貫したナビゲーション体験を提供する。

### 設計

```typescript
const location = useLocation()

// クエリパラメータを無視して pathname のみでマッチ
const isActive = (tabPath: string) => location.pathname === tabPath

// /record?id=123 のとき → pathname = '/record' → 「記録」タブがアクティブ
```

---

## パターン適用マトリクス

| コンポーネント | P-02 | P-03 | P-04 | P-05 | P-06 | P-07 | P-08 | P-09 | P-10 | P-11 |
|-------------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| AppLayout | - | ✅ | - | - | - | - | - | - | - | - |
| BottomNav | - | - | - | - | - | - | - | - | - | ✅ |
| HomePage | ✅ | - | - | - | ✅ | - | - | - | - | - |
| RecordFormPage（新規） | ✅ | - | ✅ | ✅ | ✅ | ✅ | ✅ | - | ✅ | - |
| RecordFormPage（編集） | ✅ | - | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | - |
| ProfilePage | - | - | - | ✅ | ✅ | ✅ | ✅ | - | - | - |
