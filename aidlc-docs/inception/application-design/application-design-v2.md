# アプリケーション設計 v2 — ユーザー管理 & いいね機能追加

## 概要

既存のおはぎ成長記録アプリに以下を追加する：
- Firebase Authentication（Google/Yahoo OAuth）によるログイン
- ロールベースアクセス制御（閲覧者・投稿者・管理者）
- Firebase Firestore によるいいね機能

## 技術スタック追加

| 追加パッケージ | 用途 |
|-------------|------|
| `firebase` (v10+) | Firebase SDK（Auth + Firestore） |

## 新規ファイル一覧

| ファイル | 種別 | 用途 |
|---------|------|------|
| `src/lib/firebase.ts` | 設定 | Firebase 初期化・auth/db エクスポート |
| `src/services/AuthService.ts` | サービス | Google/Yahoo サインイン・サインアウト |
| `src/services/UserService.ts` | サービス | Firestore users コレクション CRUD |
| `src/services/LikeService.ts` | サービス | Firestore likes コレクション CRUD + sessionStorage |
| `src/stores/useAuthStore.ts` | ストア | 認証状態グローバル管理（Zustand） |
| `src/pages/LoginPage.tsx` | ページ | Google/Yahoo ログイン画面 |
| `src/pages/AdminUsersPage.tsx` | ページ | ユーザー管理画面（管理者専用） |
| `src/components/features/LikeButton.tsx` | コンポーネント | いいねボタン（Firestore 連携） |
| `src/components/features/NicknameSetupModal.tsx` | コンポーネント | 初回ログイン時ニックネーム設定 |
| `src/components/layout/ProtectedRoute.tsx` | コンポーネント | ロールベースルート保護 |
| `src/pages/ForbiddenPage.tsx` | ページ | 権限不足（403）画面 |
| `firestore.rules` | 設定 | Firestore セキュリティルール |
| `.env.local.example` | 設定例 | Firebase 環境変数テンプレート |

## 変更ファイル一覧

| ファイル | 変更内容 |
|---------|--------|
| `src/App.tsx` | /login・/admin/users ルート追加、/record に ProtectedRoute |
| `src/components/layout/AppLayout.tsx` | useAuthStore 初期化 + NicknameSetupModal |
| `src/components/layout/BottomNav.tsx` | ロール別表示制御 |
| `src/pages/TimelinePage.tsx` | 編集/削除権限制御 + LikeButton |
| `src/types/index.ts` | UserRole・AppUser・LikeDoc 型追加 |

## 設計方針

1. **認証状態の一元管理**: `useAuthStore` のみが Firebase Auth を参照。他のコンポーネントはストア経由で状態取得。
2. **ルート保護の一元化**: `ProtectedRoute` コンポーネントで権限チェックを集約。ページコンポーネント内に権限チェックを散らさない。
3. **IndexedDB は変更しない**: 記録データは引き続き IndexedDB 管理。Firebase は Auth と Likes のみ。
4. **楽観的 UI 更新**: いいねボタンは Firestore レスポンスを待たずに表示を更新（UX向上）。
5. **環境変数管理**: Firebase 設定値は `VITE_FIREBASE_*` 環境変数で管理。`.env.local` はリポジトリにコミットしない。

## ユニット構成

- **Unit 1**: Firebase基盤 + 認証（lib/firebase.ts・AuthService・UserService・useAuthStore・LoginPage・NicknameSetupModal・ProtectedRoute・ForbiddenPage・App.tsx・AppLayout変更）
- **Unit 2**: 権限制御 + 管理画面（BottomNav変更・AdminUsersPage・TimelinePage権限部分変更）
- **Unit 3**: いいね機能（LikeService・LikeButton・TimelinePage LikeButton追加・types追加）
