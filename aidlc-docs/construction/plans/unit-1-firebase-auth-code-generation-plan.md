# Unit 1: Firebase基盤 + 認証 — Code Generation Plan

## ユニットコンテキスト

- **対象ストーリー**: US-11（ログイン・ログアウト）
- **依存ユニット**: なし（最初に実装）
- **ワークスペースルート**: `/Users/ooyama_te/claude/aidlc-tutorial/`
- **アプリコード配置**: `client/` 以下

## 既存ファイル確認

| ファイル | 状態 |
|---------|------|
| `client/src/main.tsx` | 既存（ErrorBoundary 実装済み - 変更不要） |
| `client/src/App.tsx` | 既存 → **変更** |
| `client/src/components/layout/AppLayout.tsx` | 既存 → **変更** |
| `client/src/types/index.ts` | 既存 → **変更** |
| `client/src/components/ErrorBoundary.tsx` | 既存・実装済み（変更不要） |

---

## 実行計画

### グループ 1: 依存パッケージ・設定ファイル

- [x] **Step 1**: `firebase` パッケージをインストール
  ```bash
  cd client && npm install firebase
  ```
  - 対象: `client/package.json`（npm が自動更新）

- [x] **Step 2**: `client/.env.local.example` を作成（新規）
  - Firebase 環境変数テンプレート

- [x] **Step 3**: `client/firebase.json` を作成（新規）
  - Emulator 設定（auth: 9099, firestore: 8080）

- [x] **Step 4**: `client/firestore.rules` を作成（新規）
  - セキュリティルール（users + likes コレクション）

---

### グループ 2: 型定義

- [x] **Step 5**: `client/src/types/index.ts` を変更（既存ファイル変更）
  - `UserRole`, `AppUser` 型を追加

---

### グループ 3: Firebase SDK 初期化

- [x] **Step 6**: `client/src/lib/firebase.ts` を作成（新規）
  - Fail Fast（必須 env var チェック）
  - Firebase App 初期化
  - Emulator 注入（`VITE_USE_EMULATOR=true` 時）
  - `auth`, `db` エクスポート

---

### グループ 4: サービス層

- [x] **Step 7**: `client/src/services/AuthService.ts` を作成（新規）
  - `signInWithGoogle()`, `signInWithYahoo()`, `signOut()`, `getCurrentUser()`

- [x] **Step 8**: `client/src/services/UserService.ts` を作成（新規）
  - `getUser()`, `createUser()`, `updateRole()`, `deleteUser()`, `getAllUsers()`, `isFirstUser()`

---

### グループ 5: 状態管理

- [x] **Step 9**: `client/src/stores/useAuthStore.ts` を作成（新規）
  - Zustand ストア（`firebaseUser`, `appUser`, `isLoading`, `isInitialized`）
  - `initialize()`, `signInWithGoogle()`, `signInWithYahoo()`, `signOut()`
  - セレクター: `selectRole`, `selectIsLoggedIn`

---

### グループ 6: UI コンポーネント

- [x] **Step 10**: `client/src/pages/LoginPage.tsx` を作成（新規）
  - Google/Yahoo ログインボタン
  - エラーメッセージ表示エリア
  - `data-testid` 属性付与

- [x] **Step 11**: `client/src/pages/ForbiddenPage.tsx` を作成（新規）
  - 403 表示 + ホームへ戻るボタン
  - `data-testid` 属性付与

- [x] **Step 12**: `client/src/components/features/NicknameSetupModal.tsx` を作成（新規）
  - ニックネーム入力フォーム（バリデーション BR-01）
  - `data-testid` 属性付与

- [x] **Step 13**: `client/src/components/layout/ProtectedRoute.tsx` を作成（新規）
  - 全画面スピナー / Navigate / ForbiddenPage / children の分岐
  - `data-testid` 属性付与

---

### グループ 7: アプリ統合

- [x] **Step 14**: `client/src/App.tsx` を変更（既存ファイル変更）
  - `/login` ルート追加
  - `/admin/users` ルート追加（AdminUsersPage は Unit 2 で実装 → placeholder）
  - `/record` を `ProtectedRoute requiredRoles={['poster', 'admin']}` で保護

- [x] **Step 15**: `client/src/components/layout/AppLayout.tsx` を変更（既存ファイル変更）
  - `useAuthStore.initialize()` を `useEffect` で呼び出し（unsubscribe return）
  - `NicknameSetupModal` 表示条件を追加

---

### グループ 8: 単体テスト

- [x] **Step 16**: `client/src/services/__tests__/AuthService.test.ts` を作成（新規）
  - `signInWithGoogle()`, `signInWithYahoo()`, `signOut()` のテスト
  - Firebase Emulator 接続

- [x] **Step 17**: `client/src/services/__tests__/UserService.test.ts` を作成（新規）
  - CRUD 操作のテスト
  - `isFirstUser()` のテスト

- [x] **Step 18**: `client/src/stores/__tests__/useAuthStore.test.ts` を作成（新規）
  - `initialize()`, ログイン/ログアウト, 状態遷移のテスト

- [x] **Step 19**: `client/src/pages/__tests__/LoginPage.test.tsx` を作成（新規）
  - レンダリング, ログインボタン, エラー表示のテスト

- [x] **Step 20**: `client/src/components/layout/__tests__/ProtectedRoute.test.tsx` を作成（新規）
  - 未認証→リダイレクト, ロール不足→ForbiddenPage, OK→children のテスト

- [x] **Step 21**: `client/src/components/features/__tests__/NicknameSetupModal.test.tsx` を作成（新規）
  - バリデーション, 送信成功, 初代ユーザー判定のテスト

---

### グループ 9: ドキュメント

- [x] **Step 22**: `aidlc-docs/construction/unit-1-firebase-auth/code/code-summary.md` を作成
  - 生成ファイル一覧・変更点サマリー

---

## ストーリートレーサビリティ

| ストーリー | カバーするStep |
|-----------|-------------|
| US-11 (ログイン・ログアウト) | Step 6〜15, 16〜21 |

## 依存関係・インターフェース

| インターフェース | 提供 | 消費（他ユニット） |
|---------------|------|----------------|
| `useAuthStore` | Unit 1 | Unit 2（BottomNav, TimelinePage, AdminUsersPage） |
| `UserService.getAllUsers()` | Unit 1 | Unit 2（AdminUsersPage） |
| `UserService.updateRole()` | Unit 1 | Unit 2（AdminUsersPage） |
| `Firebase db` | Unit 1 | Unit 3（LikeService） |
| `AppUser`, `UserRole` 型 | Unit 1 | Unit 2, 3 |
