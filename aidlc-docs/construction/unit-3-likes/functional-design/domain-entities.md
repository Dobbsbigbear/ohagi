# ドメインエンティティ — Unit 3: いいね機能

## 型定義

### LikeDoc（Firestore ドキュメント）

```typescript
export interface LikeDoc {
  count: number  // いいね数（0以上の整数）
}
```

### 既存型（変更なし）

- `GrowthRecord`（IndexedDB）: Unit 1 で定義済み
- `AppUser`（Firestore users）: Unit 1 で定義済み

---

## Firestore データ構造

```
likes/                    # コレクション
  "{recordId}"/           # ドキュメントID = record.id の文字列表現
    count: number         # いいね数（アトミックインクリメント）
```

### 例

```
likes/
  "1"/    { count: 5 }
  "2"/    { count: 0 }
  "42"/   { count: 12 }
```

### ドキュメントが存在しない場合

- `getLikeCount()`: `0` を返す（存在しない = いいねなし）
- `increment()`: `setDoc({ count: 1 })` または `updateDoc({ count: increment(1) })` で作成

---

## セッション状態（sessionStorage）

| キー | 型 | 用途 |
|-----|-----|------|
| `liked_record_{recordId}` | `"1"` (string) | 同一タブセッション内でのいいね済みフラグ |

- **スコープ**: タブセッション内のみ（タブを閉じるとリセット、ページリロードでも保持）
- **永続化なし**: Firestore には誰がいいねしたかは記録しない
- **目的**: 同一セッション内での二重いいねを防止

---

## エンティティ関係

```
GrowthRecord (IndexedDB)
  id: number ──► likes/{id} (Firestore) : count
                              ↑
                    sessionStorage: liked_record_{id}
                    （UI状態のみ、永続化なし）
```
