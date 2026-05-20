# ビジネスロジックモデル — Unit 3: いいね機能

## LikeService ロジック

### getLikeCount(recordId: number): Promise<number>

```
Firestore: getDoc(likes/{recordId})
  ├─► [存在する] doc.data().count を返す
  └─► [存在しない] 0 を返す（BR-04）
```

---

### increment(recordId: number): Promise<number>

```
sessionStorage.getItem('liked_record_{recordId}')
  ├─► [null でない] 二重いいね → 何もせず現在の count を返す（BR-02）
  └─► [null] まだいいねしていない
        ↓
      Firestore: setDoc(likes/{recordId}, { count: increment(1) }, { merge: true })
        ├─► [成功] sessionStorage.setItem('liked_record_{recordId}', '1')（BR-02）
        │          新しい count を返す（getDoc で再取得）
        └─► [失敗] エラーを throw → LikeButton でキャッチしてトースト表示
```

---

### hasLikedInSession(recordId: number): boolean

```
sessionStorage.getItem('liked_record_{recordId}') !== null
```

---

## LikeButton コンポーネントのロジック

### マウント時

```
useEffect(() => {
  1. LikeService.getLikeCount(recordId) → setCount(result)
  2. LikeService.hasLikedInSession(recordId) → setLiked(result)
}, [recordId])
```

### クリック時

```
handleClick()
  ├─► liked === true → 何もしない（BR-02）
  └─► liked === false
        setIsLoading(true)
        try:
          LikeService.increment(recordId) → newCount
          setCount(newCount)
          setLiked(true)
        catch:
          showToast('いいねに失敗しました', 'error')
        finally:
          setIsLoading(false)
```

---

## TimelinePage との統合

```
RecordCard
  └─ LikeButton
       props: recordId={record.id}
       ↑ RecordCard は LikeButton のカウントを知らない
         （LikeButton が自律的に Firestore から取得）
```

**設計判断**: LikeButton は自律コンポーネント（count を自分でフェッチ）とし、TimelinePage の状態管理を増やさない。各カードが独立して Firestore を読み込む。

---

## データフロー図

```
TimelinePage
  └─ RecordCard(record)
       └─ LikeButton(recordId=record.id)
            │  マウント時
            ├─► Firestore: likes/{recordId} → count
            ├─► sessionStorage: liked_record_{recordId} → liked
            │
            │  クリック時（liked=false）
            ├─► Firestore: setDoc({ count: increment(1) }, { merge: true })
            ├─► sessionStorage: setItem('liked_record_{recordId}', '1')
            └─► setCount, setLiked → 再レンダリング
```
