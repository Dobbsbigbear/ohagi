# コンポーネント依存関係 v2

## 依存グラフ（新規追加分）

```
firebase.ts（lib）
  └── AuthService
  └── UserService
  └── LikeService

AuthService
  └── useAuthStore

UserService
  └── useAuthStore
  └── AdminUsersPage
  └── NicknameSetupModal

LikeService
  └── LikeButton

useAuthStore
  └── AppLayout（initialize 呼び出し）
  └── LoginPage（signIn 呼び出し）
  └── BottomNav（ログイン状態・ロール表示）
  └── ProtectedRoute（ロール確認）
  └── TimelinePage（編集/削除ボタン制御）
  └── NicknameSetupModal（初回ログイン検出）

ProtectedRoute
  └── App.tsx（/record・/admin/users ルートをラップ）
```

## 変更後のルート構成

| パス | コンポーネント | 保護 |
|------|------------|------|
| `/` | HomePage | なし |
| `/login` | LoginPage | なし |
| `/graph` | GraphPage | なし |
| `/timeline` | TimelinePage | なし |
| `/photos` | PhotoGalleryPage | なし |
| `/record` | RecordFormPage | ProtectedRoute（poster, admin） |
| `/profile` | ProfilePage | なし |
| `/admin/users` | AdminUsersPage | ProtectedRoute（admin） |

## データフロー

### ログインフロー
```
ユーザー → LoginPage
  → AuthService.signInWithGoogle/Yahoo()
  → onAuthStateChanged（自動）
  → UserService.getUser(uid)
    → 存在する: useAuthStore に appUser をセット
    → 存在しない: isFirstLogin=true → NicknameSetupModal 表示
      → UserService.createUser()（初代なら role='admin'）
  → 元のページへリダイレクト
```

### いいねフロー
```
ユーザー → LikeButton クリック
  → LikeService.hasLikedInSession(recordId)
    → true: 何もしない（トースト表示）
    → false:
      → LikeService.incrementLike(recordId)  [Firestore]
      → LikeService.markLikedInSession(recordId)  [sessionStorage]
      → LikeButton の count を更新
```

### 権限制御フロー
```
ルート遷移 → ProtectedRoute
  → useAuthStore.isInitialized が false: ローディング
  → useAuthStore.firebaseUser が null: /login へリダイレクト
  → appUser.role が requiredRoles に含まれない: ForbiddenPage
  → 含まれる: children をレンダリング
```

## 既存コンポーネントへの影響範囲

| ファイル | 変更種別 | 変更内容 |
|---------|--------|---------|
| App.tsx | 変更 | /login・/admin/users ルート追加、/record に ProtectedRoute |
| AppLayout.tsx | 変更 | useAuthStore.initialize() の呼び出し + NicknameSetupModal |
| BottomNav.tsx | 変更 | ログイン状態・ロールによる表示切り替え |
| TimelinePage.tsx | 変更 | 編集/削除ボタン権限制御 + LikeButton 追加 |
| RecordFormPage.tsx | 変更なし | ProtectedRoute で保護（ファイル自体は変更不要） |
