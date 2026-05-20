# ドメインエンティティ — Unit 2: 権限制御 + 管理画面

Unit 2 は新規エンティティを定義しない。Unit 1 で定義した型を参照・利用する。

## 参照する型（Unit 1 定義済み）

```typescript
type UserRole = 'viewer' | 'poster' | 'admin'

interface AppUser {
  uid: string
  nickname: string
  email: string
  role: UserRole
  createdAt: string
}
```

## Unit 2 で利用するストア・サービス

| モジュール | 提供元 | Unit 2 での利用箇所 |
|-----------|--------|-----------------|
| `useAuthStore` | Unit 1 | BottomNav（ロール判定）、TimelinePage（ロール判定）、AdminUsersPage（自己保護判定） |
| `selectRole` | Unit 1 | BottomNav での `appUser?.role` 参照 |
| `selectIsLoggedIn` | Unit 1 | BottomNav でのログイン状態参照 |
| `UserService.getAllUsers()` | Unit 1 | AdminUsersPage のユーザー一覧取得 |
| `UserService.updateRole()` | Unit 1 | AdminUsersPage のロール変更 |
| `UserService.deleteUser()` | Unit 1 | AdminUsersPage のユーザー削除 |

## ロール表示名マッピング（UI用）

```typescript
const ROLE_LABELS: Record<UserRole, string> = {
  viewer: '閲覧者',
  poster: '投稿者',
  admin: '管理者',
}
```
