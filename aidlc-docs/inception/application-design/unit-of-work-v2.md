# ユニット定義 v2 — ユーザー管理 & いいね機能追加

## ユニット構成概要

| ユニット | 名称 | 担当ストーリー | 実装の前提 |
|---------|------|-------------|----------|
| Unit 1 | Firebase基盤 + 認証 | US-11, US-12（一部） | なし（最初に実装必須） |
| Unit 2 | 権限制御 + 管理画面 | US-12, US-13 | Unit 1 完了後 |
| Unit 3 | いいね機能 | US-14 | Unit 1 完了後 |

---

## Unit 1: Firebase基盤 + 認証

**責務**: Firebase SDK の初期化・認証状態管理・ログイン画面・ルート保護の基盤を構築する

**新規ファイル**

| ファイル | 役割 |
|---------|------|
| `src/lib/firebase.ts` | Firebase 初期化・auth/db エクスポート |
| `src/services/AuthService.ts` | Google/Yahoo サインイン・サインアウト |
| `src/services/UserService.ts` | Firestore users CRUD |
| `src/stores/useAuthStore.ts` | 認証状態グローバル管理（Zustand） |
| `src/pages/LoginPage.tsx` | ログイン画面 |
| `src/pages/ForbiddenPage.tsx` | 権限不足（403）画面 |
| `src/components/features/NicknameSetupModal.tsx` | 初回ニックネーム設定モーダル |
| `src/components/layout/ProtectedRoute.tsx` | ロールベースルート保護 |
| `firestore.rules` | Firestore セキュリティルール |
| `.env.local.example` | Firebase 環境変数テンプレート |

**変更ファイル**

| ファイル | 変更内容 |
|---------|--------|
| `src/App.tsx` | /login・/admin/users ルート追加、/record に ProtectedRoute |
| `src/components/layout/AppLayout.tsx` | useAuthStore.initialize() + NicknameSetupModal |
| `src/types/index.ts` | UserRole・AppUser 型追加 |

**テストファイル**
- `src/services/__tests__/AuthService.test.ts`
- `src/services/__tests__/UserService.test.ts`
- `src/stores/__tests__/useAuthStore.test.ts`
- `src/pages/__tests__/LoginPage.test.tsx`
- `src/components/layout/__tests__/ProtectedRoute.test.tsx`
- `src/components/features/__tests__/NicknameSetupModal.test.tsx`

---

## Unit 2: 権限制御 + 管理画面

**責務**: ロール別の UI 制御と管理者向けユーザー管理画面を実装する

**新規ファイル**

| ファイル | 役割 |
|---------|------|
| `src/pages/AdminUsersPage.tsx` | ユーザー管理画面（管理者専用） |

**変更ファイル**

| ファイル | 変更内容 |
|---------|--------|
| `src/components/layout/BottomNav.tsx` | ロール別表示制御（ログイン/ログアウト・記録追加ボタン） |
| `src/pages/TimelinePage.tsx` | 投稿者/管理者のみ編集・削除ボタン表示 |

**テストファイル**
- `src/pages/__tests__/AdminUsersPage.test.tsx`
- `src/components/layout/__tests__/BottomNav.test.tsx`（既存を更新）
- `src/pages/__tests__/TimelinePage.test.tsx`（既存を更新）

---

## Unit 3: いいね機能

**責務**: Firestore 連携のいいねボタンを実装し、タイムラインに統合する

**新規ファイル**

| ファイル | 役割 |
|---------|------|
| `src/services/LikeService.ts` | Firestore likes CRUD + sessionStorage |
| `src/components/features/LikeButton.tsx` | いいねボタン（カウント付き） |

**変更ファイル**

| ファイル | 変更内容 |
|---------|--------|
| `src/pages/TimelinePage.tsx` | LikeButton を RecordCard に追加 |
| `src/types/index.ts` | LikeDoc 型追加 |

**テストファイル**
- `src/services/__tests__/LikeService.test.ts`
- `src/components/features/__tests__/LikeButton.test.tsx`
- `src/pages/__tests__/TimelinePage.test.tsx`（既存を更新） ※Unit 2 と統合

---

## 実装順序

```
Unit 1（Firebase基盤 + 認証）
  ↓ 完了後
Unit 2（権限制御 + 管理画面）  ←→  Unit 3（いいね機能）
  ※ Unit 2 と Unit 3 は Unit 1 完了後に並行実装可能
```
