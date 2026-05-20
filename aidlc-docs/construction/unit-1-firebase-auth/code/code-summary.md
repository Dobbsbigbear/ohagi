# コードサマリー — Unit 1: Firebase基盤 + 認証

## 新規作成ファイル

| ファイル | 役割 |
|---------|------|
| `client/.env.local.example` | Firebase 環境変数テンプレート |
| `client/.env.test` | Vitest 用 Firebase Emulator 設定 |
| `client/firebase.json` | Firebase Emulator 設定（auth:9099, firestore:8080） |
| `client/firestore.rules` | Firestore セキュリティルール（users/likes） |
| `client/src/lib/firebase.ts` | Firebase SDK 初期化（Fail Fast + Emulator注入） |
| `client/src/services/AuthService.ts` | Google/Yahoo OAuth ラッパー |
| `client/src/services/UserService.ts` | Firestore users コレクション CRUD |
| `client/src/stores/useAuthStore.ts` | 認証状態管理 Zustand ストア |
| `client/src/pages/LoginPage.tsx` | ログイン画面 |
| `client/src/pages/ForbiddenPage.tsx` | 403 権限不足画面 |
| `client/src/components/features/NicknameSetupModal.tsx` | 初回ニックネーム設定モーダル |
| `client/src/components/layout/ProtectedRoute.tsx` | ロールベースルート保護 |

## テスト新規作成ファイル

| ファイル | テスト数 |
|---------|---------|
| `client/src/services/__tests__/AuthService.test.ts` | 4 |
| `client/src/services/__tests__/UserService.test.ts` | 7 |
| `client/src/stores/__tests__/useAuthStore.test.ts` | 6 |
| `client/src/pages/__tests__/LoginPage.test.tsx` | 5 |
| `client/src/components/layout/__tests__/ProtectedRoute.test.tsx` | 5 |
| `client/src/components/features/__tests__/NicknameSetupModal.test.tsx` | 5 |

## 変更ファイル

| ファイル | 変更内容 |
|---------|--------|
| `client/package.json` | firebase パッケージ追加 |
| `client/src/types/index.ts` | `UserRole`, `AppUser` 型追加 |
| `client/src/App.tsx` | /login, /forbidden, /admin/users ルート追加; /record に ProtectedRoute |
| `client/src/components/layout/AppLayout.tsx` | useAuthStore.initialize() + NicknameSetupModal 統合 |

## 変更なし（既存実装が対応済み）

| ファイル | 理由 |
|---------|------|
| `client/src/main.tsx` | ErrorBoundary 実装済み |
| `client/src/components/ErrorBoundary.tsx` | 実装済み |

## NFR パターン実装状況

| パターン | 実装ファイル |
|---------|-----------|
| Fail Fast | `firebase.ts` の env var チェック |
| 二層アクセス制御 | `firestore.rules` + `ProtectedRoute.tsx` |
| Observer | `useAuthStore.ts` の onAuthStateChanged |
| エラー境界 | 既存 `ErrorBoundary.tsx` を流用 |
| Emulator 注入 | `firebase.ts` の VITE_USE_EMULATOR 分岐 |
| 楽観的 UI 更新 | `NicknameSetupModal.tsx` の setAppUser 直接呼び出し |

## 実行前提条件

```bash
# Firebaseパッケージがインストール済み
cd client && npm install firebase

# Vitest 実行前に Emulator 起動（UserService.test.ts のみ必須）
firebase emulators:start --only auth,firestore

# 単体テスト実行
npm test

# 開発サーバー起動（.env.local に VITE_FIREBASE_* を設定済みの場合）
npm run dev
```
