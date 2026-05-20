# Code Summary — Unit 2: 権限制御 + 管理画面

## 変更・追加ファイル一覧

| ファイル | 種別 | 概要 |
|---------|------|------|
| `client/src/components/layout/BottomNav.tsx` | 変更 | ロール別ナビゲーション表示制御 |
| `client/src/pages/TimelinePage.tsx` | 変更 | isEditable + 空状態アクション制御 |
| `client/src/pages/AdminUsersPage.tsx` | 新規 | ユーザー管理ページ |
| `client/src/App.tsx` | 変更 | AdminUsersPage へのルート置換 |
| `client/src/components/layout/__tests__/BottomNav.test.tsx` | 更新 | ロール別表示テスト追加 |
| `client/src/pages/__tests__/TimelinePage.test.tsx` | 更新 | isEditable テスト追加 |
| `client/src/pages/__tests__/AdminUsersPage.test.tsx` | 新規 | AdminUsersPage テスト |

## 実装詳細

### BottomNav.tsx（変更）

- `useAuthStore` から `appUser`, `signOut` を取得
- `isPoster = appUser?.role === 'poster' || appUser?.role === 'admin'`
- **poster/admin**: 6要素 [ホーム, 記録を追加(nav-record), グラフ, タイムライン, 写真, ログアウト(nav-logout)]
- **viewer/未ログイン**: 5要素 [ホーム, ログイン(nav-login), グラフ, タイムライン, 写真]

### TimelinePage.tsx（変更）

- `useAuthStore` から `appUser` を取得し `isPoster` を算出
- `RecordCard` に `isEditable: boolean` prop を追加
- `isEditable=false` のとき編集・削除ボタンを非レンダリング
- 空状態の `action` prop: `isPoster` のときのみ渡す

### AdminUsersPage.tsx（新規）

- `data-testid="admin-users-page"`
- ユーザーカード: `data-testid="user-card-{uid}"`
- ロール選択: `data-testid="role-select-{uid}"`
- 削除ボタン: `data-testid="delete-user-button-{uid}"`
- **楽観的 UI 更新**: ロール変更時に即座にステート更新、失敗時にロールバック
- **自己保護**: `isSelf = user.uid === appUser?.uid` → ロール選択・削除を `disabled`

## NFR コンプライアンス

| ルールID | 対応 |
|---------|------|
| SECURITY-05 | `UserRole` 型（`'viewer' \| 'poster' \| 'admin'`）を `select` の `onChange` で `as UserRole` キャスト |
| SECURITY-08 | `ProtectedRoute requiredRoles={['admin']}` が `/admin/users` を保護（Unit 1 実装済み） |
| SECURITY-09 | `isSelf` フラグで管理者自身の削除・ロール変更を `disabled` |
| SECURITY-15 | ロール変更・削除失敗時に `showToast('...', 'error')` でユーザー通知 |

## テストカバレッジ

- **BottomNav.test.tsx**: poster/admin（6要素）、viewer/未ログイン（5要素）、nav-login/nav-logout 表示制御
- **TimelinePage.test.tsx**: poster（編集・削除ボタン表示、空状態アクション表示）、viewer（編集・削除ボタン非表示、空状態アクション非表示）
- **AdminUsersPage.test.tsx**: 一覧表示、自己保護、ロール変更（楽観的更新・失敗時ロールバック）、ユーザー削除（確認・失敗）、エラー状態
