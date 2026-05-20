# Tech Stack Decisions — Unit 3: いいね機能

## 新規依存なし

Unit 3 は既存の技術スタックのみを使用する。新規 npm パッケージのインストールは不要。

---

## 使用技術

| 技術 | 用途 | 選定理由 |
|-----|------|---------|
| Firebase Firestore | いいね数の永続化 | Unit 1 で導入済み。`increment()` アトミック操作をネイティブサポート |
| `sessionStorage` | 同一セッション内いいね済み状態 | ブラウザネイティブ API。ログイン不要で追跡可能。タブを閉じるとリセットされる仕様に一致 |
| lucide-react `Heart` | いいねアイコン | プロジェクト既存の依存。`fill="currentColor"` で塗りつぶし/アウトラインを切り替え可能 |
| Zustand `useUIStore` | エラートースト表示 | Unit 1 で導入済み。`showToast` を再利用 |

---

## Firestore 操作

| 操作 | SDK メソッド | 用途 |
|-----|------------|------|
| いいね数取得 | `getDoc(doc(db, 'likes', String(recordId)))` | マウント時の初期カウント取得 |
| いいねインクリメント | `setDoc(ref, { count: increment(1) }, { merge: true })` | 初回作成 + 既存ドキュメント更新を1命令で処理 |
| 再取得 | `getDoc()` → `data().count` | increment 後の最新カウント確認（楽観的でなく確定値） |

**`setDoc` + `merge: true` を採用する理由**: `updateDoc` はドキュメント未存在時にエラーになる。`setDoc` + `{ merge: true }` は存在する場合はマージ、存在しない場合は新規作成するため、初回いいね時の条件分岐が不要になる。

---

## sessionStorage スキーム

```
キー: "liked_record_{recordId}"   // e.g., "liked_record_42"
値:   "1"                          // 存在すればいいね済み
```

- `sessionStorage.getItem(key)`: いいね済みチェック（`!== null` で判定）
- `sessionStorage.setItem(key, '1')`: いいね完了マーク

---

## テスト技術

| 技術 | 用途 |
|-----|------|
| Vitest + @testing-library/react | LikeButton 単体テスト（jsdom） |
| Firebase Emulator Suite (Firestore port 8080) | LikeService 統合テスト |
| `.env.test` | Emulator 接続設定（Unit 1 で作成済み） |

---

## Security Baseline コンプライアンスサマリー（Unit 3）

| ルールID | 判定 | 根拠 |
|---------|------|------|
| SECURITY-01 | N/A | Firestore はマネージドサービス。暗号化は Firebase が管理 |
| SECURITY-02 | N/A | フロントエンド SPA のみ。ネットワーク仲介レイヤーなし |
| SECURITY-03 | N/A | クライアント側のみ。構造化ログ基盤は Unit 1 のサーバーサイドスコープ外 |
| SECURITY-04 | N/A | HTTP ヘッダーはホスティング設定で対応。このユニットのスコープ外 |
| SECURITY-05 | Compliant | `recordId` は TypeScript `number` 型で型安全。LikeService でガード追加 |
| SECURITY-06 | N/A | IAM ポリシーなし（フロントエンドのみ） |
| SECURITY-07 | N/A | ネットワーク設定なし |
| SECURITY-08 | Compliant（文書化済み例外あり） | likes コレクションは全ユーザーへの開放が仕様要件。PIIなし |
| SECURITY-09 | N/A | 本ユニットに新規デプロイコンポーネントなし |
| SECURITY-10 | N/A | 新規依存パッケージなし |
| SECURITY-11 | Compliant | sessionStorage + isLoading で二重いいね防止。悪用リスクは低（PII非保存） |
| SECURITY-12 | N/A | 認証は Unit 1 で実装済み |
| SECURITY-13 | N/A | Firestore SDK がデシリアライゼーションを安全に処理 |
| SECURITY-14 | N/A | アラート・モニタリングはインフラスコープ外 |
| SECURITY-15 | Compliant | try/catch + showToast。getLikeCount はエラー時 0 を返す（fail-safe） |
