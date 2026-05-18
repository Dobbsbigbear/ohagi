# Frontend Components — Unit 2: コアUI

## App.tsx

**責務**: React Router v6 ルーティング設定、ErrorBoundary ラップ

```typescript
// ルート構成
<BrowserRouter>
  <Routes>
    <Route element={<AppLayout />}>
      <Route path="/"         element={<HomePage />} />
      <Route path="/record"   element={<RecordFormPage />} />
      <Route path="/profile"  element={<ProfilePage />} />
      <Route path="/graph"    element={<GraphPage />} />      {/* Unit 3 */}
      <Route path="/timeline" element={<TimelinePage />} />   {/* Unit 3 */}
      <Route path="/photos"   element={<PhotoGalleryPage />} />{/* Unit 3 */}
    </Route>
  </Routes>
</BrowserRouter>
```

**ErrorBoundary**: main.tsx でラップ、エラー時に「予期しないエラーが発生しました」メッセージ表示

---

## main.tsx

**責務**: ReactDOM.createRoot、ErrorBoundary、App マウント

```typescript
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
```

---

## AppLayout

**責務**: 全ページ共通ラッパー。BottomNav のスペース確保、Toast・ConfirmDialog のレンダリング

**レイアウト構造**:
```
<div class="flex flex-col min-h-screen">
  <main class="flex-1 overflow-y-auto pb-16">   ← BottomNav分のpadding
    <Outlet />
  </main>
  <BottomNav />
  <Toast />
  <ConfirmDialog />
</div>
```

**ユーザーインタラクション**: なし（子コンポーネント経由）

---

## BottomNav

**責務**: 5タブナビゲーション、現在パスに基づくアクティブ表示

**タブ定義**:
| index | path | ラベル | アイコン |
|-------|------|-------|--------|
| 0 | `/` | ホーム | HouseIcon |
| 1 | `/record` | 記録 | PlusCircleIcon |
| 2 | `/graph` | グラフ | ChartIcon |
| 3 | `/timeline` | タイムライン | ListIcon |
| 4 | `/photos` | 写真 | PhotoIcon |

**アクティブ判定**: `useLocation().pathname === tab.path`

**レイアウト**: 画面下部固定、5等分グリッド、各タブはアイコン+テキスト縦並び

**ユーザーインタラクション**:
- タブ押下 → 対応パスへ遷移（`<Link>` または `useNavigate`）

---

## HomePage

**責務**: US-01 の UI 表示（最新体重・写真・案内）

**表示条件分岐**:
```
records.length === 0
  → <EmptyState title="まだ記録がありません" action={{ label: "記録を追加", onClick: () => navigate('/record') }} />

records.length > 0
  → おはぎ名前 (profile?.name ?? 'おはぎ')
  → 最新体重 (latestRecord.weightKg kg)
  → 最新記録日 (formatDate(latestRecord.date))
  → 最新写真サムネイル (latestPhotoUrl がある場合)
  → 「記録を追加」ボタン → /record
```

**データ取得タイミング**: useEffect([]) でマウント時に1回

---

## RecordFormPage

**責務**: US-02, US-03 のフォームUI（新規/編集両対応）

**新規/編集モード切り替え**:
```typescript
const [searchParams] = useSearchParams()
const editId = searchParams.get('id')   // null = 新規, '123' = 編集
const isEditMode = editId !== null
```

**フォーム要素**:
| 要素 | type | バリデーション |
|-----|------|-------------|
| 記録日 | `<input type="date">` | 必須 |
| 体重 | `<WeightInput>` | validateWeight |
| メモ | `<textarea>` | 任意、最大 500 文字 |
| 写真 | `<PhotoPicker>` | 最大 5 枚 |

**ボタン**:
- 「保存」: `type="submit"`, disabled when isSubmitting
- 「キャンセル」: `type="button"`, `navigate(-1)` で前のページへ

**ローディング表示**: isLoading (編集時初期化中) → `<LoadingSpinner>` でフォーム全体を隠す

---

## WeightInput

**責務**: 体重入力フィールド + バリデーションエラー表示

**Props**:
```typescript
{
  value: string
  onChange: (value: string) => void
  error: string | null
  disabled?: boolean
}
```

**入力仕様**:
- `type="number"` または `type="text"` + `inputMode="decimal"`（モバイル数値キーボード対応）
- `step="0.01"` (0.01kg単位)
- プレースホルダー: 「例: 3.45」
- エラー時: フィールド下に赤文字でエラーメッセージ表示

---

## PhotoPicker

**責務**: 写真選択・サムネイルプレビュー・個別削除（送信前）

**Props**:
```typescript
{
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

**表示レイアウト**:
```
[サムネイルグリッド (3列)]
  各サムネイル: 画像 + 右上に×ボタン
  既存写真のうち photosToDelete に含まれないもの + 新規プレビュー
[写真を追加ボタン] (totalPhotos < maxPhotos の場合のみ表示)
```

**ユーザーインタラクション**:
- 「写真を追加」ボタン → `<input type="file" accept="image/*" capture="environment" multiple>` をプログラマティックにクリック
- ファイル選択後 → onAddFiles(selectedFiles) を呼び出し
- サムネイルの×ボタン (既存) → onDeleteExisting(photo.id)
- サムネイルの×ボタン (新規) → onDeleteNew(index)

---

## ProfilePage

**責務**: US-10 のプロファイル編集フォームUI

**フォーム要素**:
| 要素 | type | バリデーション |
|-----|------|-------------|
| 名前 | `<input type="text">` | 必須, 1〜50文字 |
| 生年月日 | `<input type="date">` | 任意、今日以前 |

**ボタン**:
- 「保存」: disabled when isSubmitting
- プレースホルダー: 「おはぎ」(name), 「2023-04-01」(birthDate)

---

## Toast

**責務**: 通知オーバーレイ (useUIStore.toast から読み取り)

**表示位置**: 画面上部中央、固定配置

**タイプ別スタイル**:
| type | 色 |
|------|---|
| success | 緑 |
| error | 赤 |
| info | 青 |

**ユーザーインタラクション**: ×ボタン押下 → `hideToast()`

---

## ConfirmDialog

**責務**: 削除確認モーダル (useUIStore.confirmDialog から読み取り)

**表示条件**: `confirmDialog !== null`

**レイアウト**: 画面中央モーダル、背景オーバーレイ

**ボタン**:
- 「確認」: `confirmDialog.onConfirm()` 実行後 `closeConfirm()`
- 「キャンセル」: `closeConfirm()`

---

## EmptyState

**責務**: データなし状態の案内表示

**Props**:
```typescript
{
  icon?: ReactNode      // オプション
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}
```

---

## LoadingSpinner

**責務**: ローディングインジケーター

**Props**:
```typescript
{
  size?: 'sm' | 'md' | 'lg'  // デフォルト: 'md'
}
```

**表示**: アニメーション回転する円形スピナー（Tailwind CSS animate-spin）

---

## コンポーネント依存関係

```
App.tsx
  └── AppLayout
        ├── [Outlet]
        │     ├── HomePage
        │     │     └── EmptyState
        │     ├── RecordFormPage
        │     │     ├── WeightInput
        │     │     ├── PhotoPicker
        │     │     └── LoadingSpinner
        │     └── ProfilePage
        │           └── LoadingSpinner
        ├── BottomNav
        ├── Toast
        └── ConfirmDialog
```
