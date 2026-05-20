# NFR Design Patterns — Unit 3: いいね機能

## 1. Fail-Safe デフォルトパターン（getLikeCount）

**目的**: Firestore 取得失敗時にUIを壊さず、カウント 0 として表示する。

```
LikeButton マウント
  └─► LikeService.getLikeCount(recordId)
        ├─► [成功] setCount(result)
        └─► [失敗] setCount(0)  ← fail-safe（エラーをサイレント処理）
              ※ ユーザーへの通知不要: 初期表示のフォールバックとして 0 は適切
```

**根拠**: ネットワークエラーで全カードが壊れるより、カウント 0 表示の方がUX上許容できる。トーストは increment 失敗時のみ表示する（アクション起点のエラーのみユーザー通知）。

---

## 2. セッションスコープ二重送信防止パターン

**目的**: 同一タブセッション内での二重いいねを防止し、Firestore 書き込みを抑制する。

```
handleClick()
  ├─► sessionStorage.getItem('liked_record_{recordId}') !== null
  │     → [true] 早期リターン（何もしない）
  └─► [false] Firestore increment 実行
                sessionStorage.setItem('liked_record_{recordId}', '1')
```

**スコープ**: タブセッション中のみ。リロード後は sessionStorage が保持されるため継続有効。タブを閉じるとリセット。

**制限の受け入れ**: 複数タブや別ブラウザからの重複いいねは防止しない（家族向けアプリの利用規模では許容できるトレードオフ）。

---

## 3. isLoading ガードパターン（連打防止）

**目的**: Firestore 書き込み完了前のボタン連打を UI 層で防止する。

```typescript
const [isLoading, setIsLoading] = useState(false)

const handleClick = async () => {
  if (liked || isLoading) return  // ← 二重防止
  setIsLoading(true)
  try {
    // Firestore increment
  } finally {
    setIsLoading(false)
  }
}

<button disabled={liked || isLoading} ...>
```

---

## 4. 自律フェッチコンポーネントパターン

**目的**: TimelinePage の状態を増やさず、LikeButton が独立して Firestore から自分のカウントを取得する。

```
TimelinePage
  └─ RecordCard(record)
       └─ LikeButton(recordId=record.id)
            ↑ 親コンポーネントは count を知らない
            │ LikeButton が useEffect で自律フェッチ
            └─► Firestore: likes/{recordId} → count
```

**利点**: TimelinePage に likes 関連の状態・副作用を追加不要。RecordCard の変更も最小限（LikeButton を追加するだけ）。

---

## Security Baseline コンプライアンスサマリー（Unit 3 NFR Design）

| ルールID | パターン適用 |
|---------|------------|
| SECURITY-05 | LikeService で `recordId` の型ガード（`typeof recordId !== 'number'` チェック） |
| SECURITY-08 | Firestore rules で `likes` コレクションを open write（Unit 1 実装済み・文書化済み例外） |
| SECURITY-11 | パターン#2（sessionStorage dedup）+ パターン#3（isLoading 連打防止）で二重送信防止 |
| SECURITY-15 | パターン#1（fail-safe デフォルト）+ try/catch + showToast でエラー処理 |
