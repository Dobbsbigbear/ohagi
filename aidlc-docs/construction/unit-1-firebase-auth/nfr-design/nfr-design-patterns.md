# NFR Design Patterns — Unit 1: Firebase基盤 + 認証

## 1. Fail Fast パターン（環境変数検証）

**目的**: 必須の Firebase 設定が欠落している場合に早期に検出し、原因不明のランタイムエラーを防ぐ。

**適用箇所**: `src/lib/firebase.ts`（モジュールロード時）

**パターン**:
```
モジュールロード
  └─► 必須環境変数リストをチェック
        ├─► 全て存在 → Firebase 初期化続行
        └─► 欠落あり → Error("Missing required environment variable: <KEY>") をスロー
              └─► アプリ起動停止（画面は白紙またはグローバルエラーハンドラーが捕捉）
```

**対象変数**: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`

---

## 2. 二層アクセス制御パターン（Defense in Depth）

**目的**: SECURITY-08 準拠。クライアント側とサーバー側の2層でアクセスを制御し、単一の防衛ラインに依存しない。

**層 1（UI層）**: ProtectedRoute コンポーネント
- ロール不足時に ForbiddenPage を表示
- 目的: UX 向上（即座のフィードバック）

**層 2（データ層）**: Firestore セキュリティルール
- users コレクション: 認証済みユーザーのみ読み取り可、本人 or 管理者のみ書き込み
- 目的: クライアントコードを迂回しても保護される

```
ユーザーリクエスト
  └─► [UI層] ProtectedRoute
        ├─► ロールOK → コンポーネント表示
        └─► ロールNG → ForbiddenPage 表示（Firestore にアクセスしない）

Firestore 操作（UI通過済み）
  └─► [データ層] Firestore セキュリティルール
        ├─► 認証・権限OK → データ返却
        └─► 権限NG → Permission Denied エラー（Firebase SDK がスロー）
```

---

## 3. Observer パターン（認証状態監視）

**目的**: Firebase Auth の状態変化を1箇所で監視し、全コンポーネントに伝播する。

**実装**: `useAuthStore.initialize()` 内の `onAuthStateChanged` コールバック

```
AppLayout マウント
  └─► useAuthStore.initialize()
        └─► onAuthStateChanged サブスクリプション開始（Observer）
              │
              ├─► [Auth状態変化時] コールバック実行
              │     └─► Zustand store 更新（全購読コンポーネントに自動伝播）
              │
              └─► [AppLayout アンマウント時] unsubscribe() でリーク防止
```

**Zustand セレクター**: 必要なフィールドのみ購読することで不要な再レンダリングを防止。

---

## 4. エラー境界パターン（グローバルエラーハンドラー）

**目的**: SECURITY-15 準拠。未処理の例外（Fail Fast のスロー含む）をアプリ全体でキャッチし、ユーザーに安全なフィードバックを提供。

**実装**: React Error Boundary（クラスコンポーネント）を `App.tsx` のルートに配置

```
<ErrorBoundary fallback={<ErrorFallback />}>
  <App />
</ErrorBoundary>
```

**ErrorFallback 表示内容**: 「予期しないエラーが発生しました。ページを再読み込みしてください。」（スタックトレース非表示）

---

## 5. Emulator 注入パターン（テスト環境）

**目的**: 本番コードと同一バイナリで Firebase Emulator に接続し、テスト時に本番 Firebase を汚染しない。

**実装**: `src/lib/firebase.ts` で `VITE_USE_EMULATOR` 環境変数を確認

```typescript
if (import.meta.env.VITE_USE_EMULATOR === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099')
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
```

**テスト実行前提**: `firebase emulators:start --only auth,firestore` が実行済みであること

---

## 6. 楽観的 UI 更新パターン（ニックネーム設定後）

**目的**: ニックネーム設定完了後に Firestore の再読み取りを省略し、即座に UI を更新する。

**実装**: NicknameSetupModal の `handleSubmit` 完了後に `useAuthStore.appUser` を直接更新

```
createUser() 完了
  └─► useAuthStore.setState({ appUser: newUser })  // Firestore 再読み取り不要
        └─► AppLayout が NicknameSetupModal を非表示に（条件再評価）
```

---

## Security Baseline コンプライアンスサマリー（NFR Design 段階）

| ルールID | パターン適用 |
|---------|------------|
| SECURITY-05 | ニックネームバリデーション（BR-01）→ Code Generation で実装 |
| SECURITY-08 | 二層アクセス制御パターン（#2）で対応 |
| SECURITY-09 | Fail Fast パターン（#1）+ ジェネリックエラーメッセージ（#4）で対応 |
| SECURITY-11 | AuthService/UserService/useAuthStore への分離（設計済み） |
| SECURITY-15 | エラー境界パターン（#4）で対応 |
