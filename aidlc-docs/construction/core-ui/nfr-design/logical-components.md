# 論理コンポーネント定義 — Unit 2: コアUI

---

## LC-01: AppLayout

**責務**: 全ページ共通ラッパー。ストレージ警告の初回チェック、Toast/ConfirmDialog のグローバルレンダリング。

**インターフェース**:
```typescript
// Props: なし（Outlet 経由で子を描画）
// 依存: useUIStore, checkStorageQuota
```

**パターン**: PATTERN-03（ストレージ監視）

**動作**:
- マウント時: `checkStorageQuota()` → isWarning = true なら `showToast(警告, 'info')`
- レンダリング: `<Outlet />` + `<BottomNav />` + `<Toast />` + `<ConfirmDialog />`
- Outlet 領域に `pb-16` (BottomNav 分の余白) を適用

---

## LC-02: BottomNav

**責務**: 5タブナビゲーション。`useLocation()` で現在パスを取得しアクティブスタイルを適用。

**インターフェース**:
```typescript
// Props: なし
// 依存: useLocation (react-router-dom), Link
```

**パターン**: PATTERN-11（アクティブ検出）

**タブ定義**:
| path | ラベル | アイコン（lucide-react） |
|------|-------|----------------------|
| `/` | ホーム | `<House />` |
| `/record` | 記録 | `<PlusCircle />` |
| `/graph` | グラフ | `<BarChart2 />` |
| `/timeline` | タイムライン | `<List />` |
| `/photos` | 写真 | `<Images />` |

**アクセシビリティ**: `<nav aria-label="メインナビゲーション">`, 各タブに `aria-current="page"`（アクティブ時）

---

## LC-03: HomePage

**責務**: 最新記録（体重・日付）と最新写真（最新記録に紐づく先頭1枚）を表示。記録ゼロ時は EmptyState。

**インターフェース**:
```typescript
// Props: なし
// 依存: useRecordStore, useProfileStore, PhotoService
// Local State: latestPhoto, latestPhotoUrl, isPhotoLoading
```

**パターン**: PATTERN-02（ObjectURL + cleanup）, PATTERN-06（Zustand Selector）

**データ取得フロー**:
```
useEffect([latestRecord]) {
  if (!latestRecord) return
  PhotoService.getByRecordId(latestRecord.id!)
    .then(photos => {
      if (!photos[0]) return
      const url = PhotoService.toObjectURL(photos[0])
      setLatestPhoto(photos[0])
      setLatestPhotoUrl(url)
    })
  return () => { if (latestPhotoUrl) URL.revokeObjectURL(latestPhotoUrl) }
}
```

---

## LC-04: RecordFormPage

**責務**: 体重記録の新規作成と編集を一つのコンポーネントで担う。URL パラメータ `?id=` でモード判別。

**インターフェース**:
```typescript
// Props: なし
// 依存: useSearchParams, useRecordStore, PhotoService, compressImage, validateWeight
// Local State: date, weightKg, notes, existingPhotos, existingPhotoUrls,
//              photosToDelete, newFiles, newPreviewUrls, weightError,
//              isSubmitting, isLoading
```

**パターン**: PATTERN-02, 04, 05, 07, 08, 09, 10

**合計写真枚数制限チェック**:
```typescript
const totalPhotos = existingPhotos.filter(p => !photosToDelete.includes(p.id!)).length
                  + newFiles.length
// totalPhotos >= MAX_PHOTOS(5) → 追加ボタン非表示 + エラートースト
```

**保存フロー（新規）**:
1. validateWeight → エラーなら中断
2. newFiles を compressImage で圧縮
3. useRecordStore.addRecord → recordId 取得
4. 各圧縮ファイルを PhotoService.create
5. navigate('/timeline') + showToast('記録を保存しました', 'success')

**保存フロー（編集）**:
1. validateWeight → エラーなら中断
2. photosToDelete.forEach → PhotoService.delete
3. newFiles を compressImage → PhotoService.create
4. useRecordStore.updateRecord
5. navigate('/timeline') + showToast('記録を更新しました', 'success')

---

## LC-05: WeightInput

**責務**: 体重入力フィールド。Controlled Component。エラー時に赤枠・エラーメッセージ表示。

**インターフェース**:
```typescript
interface WeightInputProps {
  value: string
  onChange: (value: string) => void
  error: string | null
  disabled?: boolean
}
```

**パターン**: PATTERN-07（Controlled Form）

**アクセシビリティ**:
- `<label htmlFor="weight-input">体重（kg）</label>`
- `<input id="weight-input" aria-describedby="weight-error" />`
- `<span id="weight-error" role="alert">{error}</span>`

---

## LC-06: PhotoPicker

**責務**: 写真選択・サムネイルプレビュー・送信前削除。最大5枚まで。

**インターフェース**:
```typescript
interface PhotoPickerProps {
  existingPhotos: Photo[]
  existingPhotoUrls: string[]
  photosToDelete: number[]
  newFiles: File[]
  newPreviewUrls: string[]
  onAddFiles: (files: File[]) => void
  onDeleteExisting: (photoId: number) => void
  onDeleteNew: (index: number) => void
  maxPhotos?: number   // デフォルト: 5
}
```

**パターン**: PATTERN-09（写真プレビュー差分管理）

**ファイル選択**:
- `<input type="file" accept="image/*" capture="environment" multiple ref={inputRef} />`
- プログラマティックにクリック → OS ファイル選択ダイアログを表示
- 選択後: 合計枚数チェック → onAddFiles(ファイル配列)

**サムネイル表示（グリッド3列）**:
- 既存写真（photosToDelete に含まれないもの）: `existingPhotoUrls[i]` を src に使用
- 新規写真: `newPreviewUrls[i]` を src に使用
- 各サムネイル右上に `<X />` ボタン（lucide-react）

---

## LC-07: ProfilePage

**責務**: おはぎのプロファイル（名前・生年月日）編集フォーム。

**インターフェース**:
```typescript
// Props: なし
// 依存: useProfileStore, validateProfile
// Local State: name, birthDate, errors, isSubmitting
```

**パターン**: PATTERN-05, 07, 08

**マウント時**: `useProfileStore.getState().fetchProfile()` → profile があればフォームに反映

**保存後**: 遷移なし（同ページ留まり）+ showToast('プロファイルを保存しました', 'success')

---

## LC-08: Toast

**責務**: 通知オーバーレイ。useUIStore.toast の変化に応じて表示/非表示を切り替える。

**インターフェース**:
```typescript
// Props: なし（useUIStore から直接読み取る）
// 依存: useUIStore
```

**表示ロジック**: `toast === null` なら何も描画しない（null return）

**タイプ別スタイル（Tailwind）**:
| type | クラス |
|------|-------|
| success | `bg-green-500 text-white` |
| error | `bg-red-500 text-white` |
| info | `bg-blue-500 text-white` |

**アクセシビリティ**: `role="alert"`, `aria-live="polite"`

---

## LC-09: ConfirmDialog

**責務**: 削除確認モーダル。useUIStore.confirmDialog の変化に応じて表示。

**インターフェース**:
```typescript
// Props: なし（useUIStore から直接読み取る）
// 依存: useUIStore
```

**アクセシビリティ**:
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`
- フォーカストラップ（ダイアログ内要素のみフォーカス可）
- `Escape` キーで `closeConfirm()`

---

## LC-10: EmptyState

**責務**: データなし状態の案内UI。アイコン・タイトル・説明・アクションボタンを表示。

**インターフェース**:
```typescript
interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}
```

**使用箇所（Unit 2 責務）**:
- `HomePage`: records.length === 0 → 「まだ記録がありません」+「記録を追加」

---

## LC-11: LoadingSpinner

**責務**: ローディングインジケーター。サイズ切り替え可能。

**インターフェース**:
```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
}
// sm: w-4 h-4 / md: w-8 h-8 / lg: w-12 h-12
```

**実装**: `<div className="animate-spin rounded-full border-2 border-gray-300 border-t-primary" />`

**アクセシビリティ**: `role="status"`, `aria-label="読み込み中"`

---

## LC-12: ErrorBoundary

**責務**: React の例外をキャッチし、アプリ全体がクラッシュするのを防ぐ。

**インターフェース**:
```typescript
// Class Component（React の ErrorBoundary は class でのみ実装可）
interface ErrorBoundaryState { hasError: boolean }
```

**フォールバック UI**: 「予期しないエラーが発生しました。ページを再読み込みしてください。」

**配置**: `main.tsx` — `<App />` の最外側

---

## コンポーネント依存関係グラフ

```
main.tsx (ErrorBoundary)
└── App.tsx (BrowserRouter + Routes)
    └── AppLayout (LC-01)
          ├── <Outlet />
          │     ├── HomePage (LC-03)
          │     │     └── EmptyState (LC-10)
          │     ├── RecordFormPage (LC-04)
          │     │     ├── WeightInput (LC-05)
          │     │     ├── PhotoPicker (LC-06)
          │     │     └── LoadingSpinner (LC-11)
          │     └── ProfilePage (LC-07)
          │           └── LoadingSpinner (LC-11)
          ├── BottomNav (LC-02)
          ├── Toast (LC-08)
          └── ConfirmDialog (LC-09)
```
