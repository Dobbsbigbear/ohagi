# NFR Requirements — Unit 3: いいね機能

## パフォーマンス

| 要件 | 基準 | 根拠 |
|-----|------|------|
| いいねカウント取得 | タイムライン表示後、各カードのカウントが 1 秒以内に表示 | Firestore `getDoc` は通常 100〜300ms。家族向けアプリのUX水準 |
| いいねクリック応答 | UI 反映（楽観的更新なし）は 1 秒以内 | `increment()` の往復は通常 200〜500ms |
| 同時リクエスト数 | ページあたり最大 50 件（PAGE_SIZE と同値）の Firestore `getDoc` | 各 LikeButton が自律フェッチするため、50 件ページで 50 並列読み取りが発生 |

**パフォーマンス上の留意点**:
- ページに 50 件表示時に 50 Firestore reads が発生するが、家族向けのアクセス頻度では Firebase Free Tier（50K reads/day）の範囲内
- Promise.all で並列実行するため合計待ち時間は最大 1 件分と同等

---

## セキュリティ

### SECURITY-05: 入力バリデーション

- `recordId` は TypeScript `number` 型で渡される（型安全）
- `LikeService` 内で `typeof recordId !== 'number' || recordId <= 0` をガード

### SECURITY-08: アプリケーション層アクセス制御

- いいね機能は全ユーザー（未ログイン含む）に開放（US-14 仕様）
- Firestore rules で `likes/{docId}` に `allow read, write: if true` を設定済み（Unit 1 実装済み）
- **文書化済み例外**: likes コレクションはPIIを含まず（カウント数のみ）、開放 write は仕様要件

### SECURITY-11: セキュアデザイン

- **二重いいね防止（クライアント側）**: `isLoading` state + sessionStorage dedup
- **レート制限**: クライアント側 `isLoading` で連打防止。サーバー側制限はないが、同一セッション内での重複実行は sessionStorage で防止済み
- **悪用シナリオ**: 悪意あるユーザーが大量いいねを送信するリスクはあるが、likes のカウント数は誰かのPIIではなく、整数カウントのみ。カウント汚染リスクは低い

### SECURITY-15: 例外処理

- `LikeButton.handleClick()`: try/catch で Firestore エラーをキャッチし `showToast('いいねに失敗しました', 'error')` を表示
- `LikeService.getLikeCount()`: エラー時は 0 を返す（fail-safe デフォルト）

---

## 信頼性

| 要件 | 基準 |
|-----|------|
| オフライン時の挙動 | Firestore SDK がオフライン検出 → エラー → トースト表示 |
| いいね数の整合性 | Firestore `increment()` アトミック操作で整合性保証 |
| リロード後の状態 | いいね数: Firestore から再取得（最新）。いいね済み状態: sessionStorage でセッション中は保持 |

---

## テスト要件（Property-Based Testing）

Property-Based Testing（PBT）は本ユニットに適用：

| プロパティ | 検証内容 |
|----------|---------|
| P-01: カウント非負 | `getLikeCount()` の戻り値は常に `>= 0` の整数 |
| P-02: 冪等性（セッション内） | 同一 `recordId` に対し `increment()` を複数回呼んでも、sessionStorage チェック後 2 回目以降は count が増えない |
| P-03: アトミック性 | `increment()` は必ず ±0 または +1 の変化のみ |

---

## アクセシビリティ

- いいねボタンに `aria-label`（例: 「いいね、現在 5 件」）を付与
- いいね済みボタンには `aria-pressed="true"` を設定
