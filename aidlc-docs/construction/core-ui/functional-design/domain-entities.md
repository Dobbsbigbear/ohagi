# Domain Entities — Unit 2: コアUI

## コンポーネント階層

```
App.tsx
└── <BrowserRouter>
    └── AppLayout (全ルート共通ラッパー)
        ├── <Outlet />          ← ページコンテンツ
        ├── BottomNav           ← 5タブナビゲーション
        ├── Toast               ← 通知オーバーレイ
        └── ConfirmDialog       ← 削除確認ダイアログ
            ページ (Outlet に描画):
            ├── HomePage          ( / )
            ├── RecordFormPage    ( /record?id=xxx )
            ├── ProfilePage       ( /profile )
            ├── GraphPage         ( /graph )         ← Unit 3
            ├── TimelinePage      ( /timeline )      ← Unit 3
            └── PhotoGalleryPage  ( /photos )        ← Unit 3
```

---

## ルーティング定義

| パス | ページ | モード |
|-----|-------|-------|
| `/` | HomePage | 常に表示モード |
| `/record` | RecordFormPage | 新規モード（id パラメータなし） |
| `/record?id=:id` | RecordFormPage | 編集モード（id で既存記録ロード） |
| `/profile` | ProfilePage | 常に編集モード |
| `/graph` | GraphPage | Unit 3 |
| `/timeline` | TimelinePage | Unit 3 |
| `/photos` | PhotoGalleryPage | Unit 3 |

---

## コンポーネント別 Props / State

### AppLayout

```typescript
// Props: なし（Outlet 経由で子を描画）
// State: なし（useUIStore から直接読み取る）

// 依存ストア:
// - useUIStore: toast, confirmDialog → 各コンポーネントに渡す
```

### BottomNav

```typescript
// Props: なし
// State: なし（useLocation() で現在パスを取得）

interface TabConfig {
  path: string
  label: string
  icon: ReactNode
}

// タブ定義:
const TABS: TabConfig[] = [
  { path: '/',         label: 'ホーム',           icon: HomeIcon },
  { path: '/record',   label: '記録',             icon: PlusIcon },
  { path: '/graph',    label: 'グラフ',           icon: ChartIcon },
  { path: '/timeline', label: 'タイムライン',      icon: ListIcon },
  { path: '/photos',   label: '写真',             icon: PhotoIcon },
]

// アクティブ判定: location.pathname === tab.path
// /record?id=xxx も /record タブをアクティブにする
```

### HomePage

```typescript
// Props: なし
// Local State:
interface HomePageState {
  latestPhoto: Photo | null       // 最新記録に紐づく先頭写真
  latestPhotoUrl: string | null   // ObjectURL（revoke管理が必要）
  isPhotoLoading: boolean
}

// 依存ストア:
// - useRecordStore: records (selectLatestRecord で最新記録取得)
// - useProfileStore: profile (おはぎの名前表示)

// マウント時フロー:
// 1. fetchRecords() (store が空の場合)
// 2. selectLatestRecord で最新記録を取得
// 3. 最新記録があれば PhotoService.getByRecordId(id) → [0] を取得
// 4. photo があれば PhotoService.toObjectURL(photo) でプレビューURL生成
// 5. アンマウント時に URL.revokeObjectURL(latestPhotoUrl)
```

### RecordFormPage

```typescript
// URL: /record または /record?id=:id
// Props: なし（useSearchParams() で id 取得）

interface RecordFormState {
  // フォームフィールド
  date: string              // YYYY-MM-DD、デフォルト: 今日
  weightKg: string          // 文字列として管理（入力中は数値変換しない）
  notes: string

  // 写真管理
  existingPhotos: Photo[]          // 編集時: DB から取得した既存写真
  existingPhotoUrls: string[]      // ObjectURL (revoke 対象)
  photosToDelete: number[]         // 編集時: 削除予定の既存写真 ID
  newFiles: File[]                 // 新規追加ファイル
  newPreviewUrls: string[]         // 新規ファイルの ObjectURL (revoke 対象)

  // UI状態
  weightError: string | null
  isSubmitting: boolean
  isLoading: boolean               // 編集時の初期データ取得中
}

// 編集モード判定:
// const [searchParams] = useSearchParams()
// const editId = searchParams.get('id')
// const isEditMode = editId !== null

// 写真合計枚数: existingPhotos.filter(not in photosToDelete).length + newFiles.length
// 上限: 5枚

// アンマウント時:
// existingPhotoUrls.forEach(URL.revokeObjectURL)
// newPreviewUrls.forEach(URL.revokeObjectURL)
```

### WeightInput

```typescript
interface WeightInputProps {
  value: string
  onChange: (value: string) => void
  error: string | null
  disabled?: boolean
}
// State: なし（Controlled component）
```

### PhotoPicker

```typescript
interface PhotoPickerProps {
  existingPhotos: Photo[]         // 既存写真（ObjectURL付き）
  existingPhotoUrls: string[]
  photosToDelete: number[]        // 削除予定の既存写真 ID
  newFiles: File[]
  newPreviewUrls: string[]
  onAddFiles: (files: File[]) => void
  onDeleteExisting: (photoId: number) => void
  onDeleteNew: (index: number) => void
  maxPhotos?: number              // デフォルト: 5
}
// State: なし（Controlled component）
```

### ProfilePage

```typescript
// Props: なし
interface ProfileFormState {
  name: string
  birthDate: string   // YYYY-MM-DD または ''
  errors: Record<string, string>
  isSubmitting: boolean
}

// 依存ストア:
// - useProfileStore: profile, fetchProfile, saveProfile

// マウント時: fetchProfile()
// profile が取得されたら name, birthDate をフォームに反映
```

### 共通UIコンポーネント

```typescript
// Toast (props なし — useUIStore から直接読む)
// ConfirmDialog (props なし — useUIStore から直接読む)

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'  // デフォルト: 'md'
}
```

---

## 状態フロー概要

```
useRecordStore.records ──→ HomePage (selectLatestRecord)
useProfileStore.profile ──→ HomePage (name表示)
                         ──→ ProfilePage (フォーム初期値)
useUIStore.toast ──→ AppLayout → Toast
useUIStore.confirmDialog ──→ AppLayout → ConfirmDialog
useUIStore.activePhotoId ──→ Unit 3 (PhotoModal)
```
