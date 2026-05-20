# 論理コンポーネント — Unit 2: 権限制御 + 管理画面

## コンポーネント構成（変更・追加分）

```
App
├─ AppLayout
│   └─ BottomNav（変更: ロール別表示制御）
│       ├─ isPoster = true → [ホーム, 記録を追加, グラフ, タイムライン, 写真, ログアウト]
│       └─ isPoster = false → [ホーム, ログイン, グラフ, タイムライン, 写真]
│
├─ TimelinePage（変更: isEditable で編集・削除ボタン制御）
│   └─ RecordCard（変更: isEditable prop 追加）
│
└─ ProtectedRoute requiredRoles={['admin']}
    └─ AdminUsersPage（新規）
        ├─ UserCard × n
        │   ├─ ロール select ドロップダウン
        │   └─ 削除ボタン
        └─ useAuthStore + UserService + useUIStore
```

## 各コンポーネントの詳細

### BottomNav（変更）

| 属性 | 内容 |
|------|------|
| 変更内容 | `useAuthStore` から `appUser`, `signOut` を取得。`isPoster` フラグで表示分岐 |
| 追加 testid | `nav-login`, `nav-logout` |
| 依存 | `useAuthStore` (Unit 1) |

---

### TimelinePage（変更）

| 属性 | 内容 |
|------|------|
| 変更内容 | `useAuthStore` からロールを取得。RecordCard に `isEditable` prop を渡す |
| RecordCard 変更 | `isEditable` prop を受け取り、false の場合は編集・削除ボタンを非レンダリング |
| 空状態変更 | `isEditable` が false の場合 EmptyState に `action` prop を渡さない |
| 依存 | `useAuthStore` (Unit 1) |

---

### AdminUsersPage（新規）

| 属性 | 内容 |
|------|------|
| ルート | `/admin/users` |
| ロール保護 | Unit 1 の ProtectedRoute で admin 限定 |
| 状態 | `users: AppUser[]`, `isLoading: boolean`, `error: string \| null` |
| 依存 | `UserService` (Unit 1), `useAuthStore` (Unit 1), `useUIStore` (既存) |
| パターン | 楽観的 UI 更新（#1）, 自己保護（#2） |
