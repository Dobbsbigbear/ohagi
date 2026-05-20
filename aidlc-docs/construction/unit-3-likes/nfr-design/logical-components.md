# 論理コンポーネント — Unit 3: いいね機能

## コンポーネント構成（変更・追加分）

```
App
└─ AppLayout
    └─ TimelinePage（変更: RecordCard に LikeButton を追加）
         └─ RecordCard（変更: LikeButton を内包）
              └─ LikeButton（新規・自律フェッチ）
                   ├─ LikeService（新規）
                   │   ├─ Firestore: getDoc(likes/{recordId})
                   │   └─ setDoc({ count: increment(1) }, { merge: true })
                   ├─ sessionStorage
                   │   └─ "liked_record_{recordId}" → "1"
                   └─ useUIStore.showToast（既存）
```

---

## 各コンポーネントの詳細

### LikeService（新規）

| 属性 | 内容 |
|------|------|
| ファイル | `client/src/services/LikeService.ts` |
| 依存 | `db`（firebase.ts）, `sessionStorage` |
| メソッド | `getLikeCount(recordId)`, `increment(recordId)`, `hasLikedInSession(recordId)`, `markLikedInSession(recordId)` |
| エラー処理 | `getLikeCount`: エラー時 0 を返す（fail-safe）。`increment`: エラーを throw |

---

### LikeButton（新規）

| 属性 | 内容 |
|------|------|
| ファイル | `client/src/components/features/LikeButton.tsx` |
| Props | `recordId: number` |
| State | `count: number`, `liked: boolean`, `isLoading: boolean` |
| data-testid | `like-button-{recordId}`, `like-count-{recordId}` |
| アイコン | `Heart`（lucide-react）。`liked` 時: `fill="currentColor"` |
| aria属性 | `aria-label="いいね、{count}件"`, `aria-pressed={liked}` |
| 依存 | `LikeService`, `useUIStore` |
| パターン | Fail-safe デフォルト（#1）, セッションdedup（#2）, isLoading ガード（#3）, 自律フェッチ（#4） |

---

### RecordCard（変更）

| 属性 | 内容 |
|------|------|
| ファイル | `client/src/pages/TimelinePage.tsx`（内部コンポーネント） |
| 変更内容 | `<LikeButton recordId={record.id!} />` を追加 |
| Props 変更 | なし（LikeButton は recordId のみ受け取る） |

---

### types/index.ts（変更）

```typescript
// 追加
export interface LikeDoc {
  count: number
}
```

---

## データフロー

```
[ユーザー] → LikeButton.handleClick()
               ├─► sessionStorage チェック（即時）
               ├─► isLoading = true（UI更新）
               ├─► LikeService.increment(recordId)
               │     └─► Firestore: setDoc({ count: increment(1) }, { merge: true })
               ├─► sessionStorage.setItem('liked_record_{id}', '1')
               ├─► 新しい count をステートに反映
               └─► isLoading = false、liked = true
```

```
[マウント時] → LikeButton useEffect
               ├─► LikeService.getLikeCount(recordId) → setCount
               └─► LikeService.hasLikedInSession(recordId) → setLiked
```
