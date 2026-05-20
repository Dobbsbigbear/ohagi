# Unit 1: Firebase基盤 + 認証 — Functional Design Plan

## 対象ユニット
- **Unit 1**: Firebase基盤 + 認証
- **担当ストーリー**: US-11（ログイン・ログアウト）
- **依存**: なし（最初に実装）

## 実行計画

- [x] Step 1: ユニット定義・ストーリーマップの確認
- [x] Step 2: 計画作成
- [x] Step 3: 設計上の確認事項を質問・回答収集
- [x] Step 4: ビジネスロジックモデル生成
- [x] Step 5: ビジネスルール生成
- [x] Step 6: ドメインエンティティ生成
- [x] Step 7: フロントエンドコンポーネント設計生成
- [ ] Step 8: 完了メッセージ提示・承認待ち

## 確認事項（Q&A）

### Q1: ニックネームのバリデーション
初回ログイン時のニックネーム入力欄のバリデーションルールを確認します。

### Q2: 管理者によるユーザー削除の範囲
AdminUsersPage から管理者がユーザーを削除した場合、Firebase Authentication のアカウントも削除するか、Firestore の users ドキュメントのみ削除するか。

### Q3: OAuth ログイン失敗時の UX
Google/Yahoo ポップアップがブロックされた、ネットワークエラー等でログインが失敗した場合のエラー表示。

### Q4: ProtectedRoute のローディング状態
`useAuthStore.isInitialized` が false の間（認証状態確認中）、ProtectedRoute は何を表示するか。
