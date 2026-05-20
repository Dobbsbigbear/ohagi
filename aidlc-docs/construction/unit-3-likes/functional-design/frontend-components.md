# フロントエンドコンポーネント — Unit 3: いいね機能

## コンポーネント構成（変更・追加分）

```
TimelinePage（変更: RecordCard に LikeButton を追加）
  └─ RecordCard（変更: LikeButton を内包）
       └─ LikeButton（新規）
            ├─ count: number（Firestore から取得）
            └─ liked: boolean（sessionStorage から取得）
```

---

## LikeButton（新規）

### Props

```typescript
interface LikeButtonProps {
  recordId: number
}
```

### State

```typescript
const [count, setCount] = useState(0)
const [liked, setLiked] = useState(false)
const [isLoading, setIsLoading] = useState(false)
```

### data-testid

| 要素 | testid |
|-----|--------|
| ボタン | `like-button-{recordId}` |
| カウント表示 | `like-count-{recordId}` |

### ユーザーインタラクション

| イベント | 状態 | アクション |
|---------|------|----------|
| マウント | - | Firestore から count 取得、sessionStorage から liked 取得 |
| クリック（liked=false） | 通常 | increment → count+1、liked=true |
| クリック（liked=true） | いいね済み | 何もしない |
| クリック中 | isLoading=true | ボタン disabled |
| エラー | - | showToast('いいねに失敗しました', 'error') |

### ビジュアル状態

| 状態 | ボタンスタイル |
|-----|------------|
| 未いいね | `text-gray-400 hover:text-pink-500` + ハートアイコン（アウトライン） |
| いいね済み | `text-pink-500` + ハートアイコン（塗りつぶし） |
| ローディング中 | `opacity-50 cursor-not-allowed` |

### アイコン

- 未いいね: `Heart`（lucide-react、アウトライン）
- いいね済み: `Heart`（`fill="currentColor"`で塗りつぶし）

---

## RecordCard（変更）

### 変更内容

- `LikeButton` を カードの下部に追加
- `isEditable` prop は Unit 2 で追加済み

### 変更後のレイアウト

```
┌──────────────────────────────────────┐
│ [写真] 日付                  [編集]  │
│         体重 kg              [削除]  │
│         メモ（truncate）             │
│ ♡ {count}                           │ ← LikeButton 追加
└──────────────────────────────────────┘
```

---

## TimelinePage（変更）

### 変更内容

- `RecordCard` 内の `LikeButton` は自律フェッチ（TimelinePage 側の状態変更なし）
- `LikeButton` の import 追加

### 変更点（最小限）

```typescript
// RecordCard に LikeButton を追加するだけ
// TimelinePage 側は変更不要（RecordCard が props を変更）
```

---

## types/index.ts（変更）

```typescript
// 追加
export interface LikeDoc {
  count: number
}
```

---

## 依存関係

| コンポーネント/サービス | 依存先 |
|-------------------|-------|
| `LikeButton` | `LikeService`（新規）, `useUIStore`（showToast） |
| `LikeService` | `db`（firebase.ts）, `sessionStorage` |
| `TimelinePage` | `LikeButton`（新規）|
