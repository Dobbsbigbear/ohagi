# Code Summary — Unit 3: いいね機能

## 変更・追加ファイル一覧

| ファイル | 種別 | 概要 |
|---------|------|------|
| `client/src/types/index.ts` | 変更 | `LikeDoc { count: number }` 型追加 |
| `client/src/services/LikeService.ts` | 新規 | Firestore likes CRUD + sessionStorage |
| `client/src/components/features/LikeButton.tsx` | 新規 | いいねボタン（カウント付き・自律フェッチ） |
| `client/src/pages/TimelinePage.tsx` | 変更 | RecordCard に LikeButton を追加 |
| `client/src/services/__tests__/LikeService.test.ts` | 新規 | LikeService Emulator テスト |
| `client/src/components/features/__tests__/LikeButton.test.tsx` | 新規 | LikeButton 単体テスト |
| `client/src/pages/__tests__/TimelinePage.test.tsx` | 更新 | LikeButton 表示テスト追加 |

## 実装詳細

### LikeService.ts（新規）

- `getLikeCount(recordId)`: `getDoc(likes/{recordId})` → count（存在しない場合 0、エラー時も 0）
- `increment(recordId)`: `setDoc({ count: increment(1) }, { merge: true })` → 新カウントを再取得して返す
- `hasLikedInSession(recordId)`: `sessionStorage.getItem('liked_record_{id}') !== null`
- `markLikedInSession(recordId)`: `sessionStorage.setItem('liked_record_{id}', '1')`

### LikeButton.tsx（新規）

- `data-testid="like-button-{recordId}"`, `data-testid="like-count-{recordId}"`
- マウント時に `getLikeCount` と `hasLikedInSession` でステートを初期化
- **自律フェッチパターン**: 親コンポーネント（TimelinePage）の状態変更なし
- **Fail-safe**: `getLikeCount` エラー時はカウント 0 表示（`.catch(() => {})`）
- **isLoading ガード**: 書き込み中は `disabled`、エラー時 `showToast('いいねに失敗しました', 'error')`
- `aria-label="いいね、{count}件"`, `aria-pressed={liked}`

### TimelinePage.tsx（変更）

- RecordCard の構造を flex-col に変更（main row + like row）
- カードの下部ボーダー内に `<LikeButton recordId={record.id!} />` を追加

## NFR コンプライアンス

| ルールID | 対応 |
|---------|------|
| SECURITY-05 | `typeof recordId !== 'number' \|\| recordId <= 0` ガード |
| SECURITY-08 | Firestore rules の `likes` open write は文書化済み例外（Unit 1 実装済み） |
| SECURITY-11 | isLoading + sessionStorage dedup で二重いいね防止 |
| SECURITY-15 | try/catch + showToast、getLikeCount fail-safe（0を返す） |

## テストカバレッジ

- **LikeService.test.ts**: getLikeCount（ドキュメントなし/あり/無効ID）、increment（新規/既存/無効ID）、セッション管理（7テスト）
- **LikeButton.test.tsx**: 初期表示、クリック動作、エラー処理、fail-safe（10テスト）
- **TimelinePage.test.tsx**: LikeButton が全ロールで表示されること（2テスト追加）
