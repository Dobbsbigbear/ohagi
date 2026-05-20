# フロントエンドコンポーネント設計 — Unit 2: 権限制御 + 管理画面

## BottomNav（変更）

**変更前**: 全ユーザーに同一の5タブを表示（ホーム/記録/グラフ/タイムライン/写真）

**変更後**: ロールに応じて動的に表示を切り替える

### 表示パターン

**未ログイン / 閲覧者（5アイテム）**:
```
[ホーム] [ログイン] [グラフ] [タイムライン] [写真]
```

**投稿者 / 管理者（6アイテム）**:
```
[ホーム] [記録を追加] [グラフ] [タイムライン] [写真] [ログアウト]
```

### useAuthStore から取得する値

```typescript
const { appUser, signOut } = useAuthStore()
const isPoster = appUser?.role === 'poster' || appUser?.role === 'admin'
const isLoggedIn = appUser !== null
```

### data-testid

| 要素 | testid |
|------|--------|
| ログインリンク | `nav-login` |
| ログアウトリンク | `nav-logout` |
| 記録を追加ボタン | `nav-record` |

---

## TimelinePage（変更）

### 変更箇所 1: RecordCard の編集・削除ボタン

```typescript
// Props に isEditable を追加
interface RecordCardProps {
  record: GrowthRecord
  photoId: number | undefined
  onEdit: (id: number) => void
  onDelete: (id: number) => void
  isEditable: boolean  // 追加
}

// isEditable=false のとき編集・削除ボタンをレンダリングしない
{isEditable && (
  <div className="flex flex-col gap-1">
    <button data-testid={`edit-button-${record.id}`} ...>
    <button data-testid={`delete-button-${record.id}`} ...>
  </div>
)}
```

### 変更箇所 2: RecordCard への isEditable 渡し方

```typescript
// TimelinePage で appUser を取得
const { appUser } = useAuthStore()
const isEditable = appUser?.role === 'poster' || appUser?.role === 'admin'

// RecordCard に渡す
<RecordCard
  key={record.id}
  record={record}
  photoId={photoIdMap.get(record.id!)}
  onEdit={handleEdit}
  onDelete={handleDelete}
  isEditable={isEditable}
/>
```

### 変更箇所 3: 空状態の「記録を追加」ボタン

```typescript
// poster/admin のみ action prop を渡す
<EmptyState
  icon={<List className="text-gray-300" size={48} />}
  title="まだ記録がありません"
  action={
    isEditable
      ? { label: '記録を追加', onClick: () => navigate('/record') }
      : undefined
  }
/>
```

---

## AdminUsersPage（新規）

**ルート**: `/admin/users`（ProtectedRoute requiredRoles={['admin']} 配下）

### ローカル状態

| 変数 | 型 | 説明 |
|------|----|------|
| `users` | `AppUser[]` | ユーザー一覧 |
| `isLoading` | boolean | 初期データ取得中 |
| `error` | string \| null | エラーメッセージ |

### useAuthStore から取得

```typescript
const { appUser, showToast } = useAuthStore()  // 自己保護判定に使用
const showToast = useUIStore(s => s.showToast)  // エラー通知
const showConfirm = useUIStore(s => s.showConfirm)  // 削除確認
```

### ロール変更ハンドラー

```typescript
handleRoleChange = async (uid: string, newRole: UserRole) => {
  try {
    await UserService.updateRole(uid, newRole)
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role: newRole } : u))
  } catch {
    showToast('ロールの変更に失敗しました', 'error')
  }
}
```

### 削除ハンドラー

```typescript
handleDelete = (uid: string) => {
  showConfirm('このユーザーを削除しますか？', async () => {
    try {
      await UserService.deleteUser(uid)
      setUsers(prev => prev.filter(u => u.uid !== uid))
    } catch {
      showToast('削除に失敗しました', 'error')
    }
  })
}
```

### UserCard レイアウト

```
┌─────────────────────────────────────────────┐
│  [ニックネーム]                              │
│  [メールアドレス]                            │
│  ロール: [viewer▼] （select dropdown）       │
│                        [削除] ← disabled if self
└─────────────────────────────────────────────┘
```

### data-testid

| 要素 | testid |
|------|--------|
| ページコンテナ | `admin-users-page` |
| ユーザーカード | `user-card-{uid}` |
| ロール変更 select | `role-select-{uid}` |
| 削除ボタン | `delete-user-button-{uid}` |
