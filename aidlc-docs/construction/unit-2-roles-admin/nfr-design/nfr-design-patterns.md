# NFR Design Patterns — Unit 2: 権限制御 + 管理画面

## 1. 楽観的 UI 更新パターン（ロール変更）

**目的**: ロール変更後に Firestore の再フェッチなしで即座にUIを更新する。

```
ドロップダウンでロール選択
  └─► UserService.updateRole(uid, newRole) を非同期実行
        ├─► [成功] users ステートを map で更新（再fetch不要）
        └─► [失敗] showToast('ロールの変更に失敗しました', 'error')
              └─► UI は変更前の状態のまま維持（楽観的更新のキャンセル）
```

**注意**: 失敗時にロールバックが必要。`handleRoleChange` で await してエラー catch 時に state を戻す。

---

## 2. 最小権限 UI パターン（自己保護）

**目的**: SECURITY-09 準拠。管理者が誤って自分自身を削除/ダウングレードすることを UI で防ぐ。

```typescript
const isSelf = user.uid === appUser?.uid

<select disabled={isSelf} ...>  // 自分自身のロール変更は不可
<button disabled={isSelf} ...>  // 自分自身の削除は不可
```

---

## 3. 条件付きレンダリングパターン（ロール分岐）

**目的**: ロールに応じたUI要素の表示/非表示を宣言的に記述する。

```typescript
// BottomNav
const isPoster = appUser?.role === 'poster' || appUser?.role === 'admin'

return isPoster
  ? <RecordAddButton /> + allTabs + <LogoutButton />
  : allTabsWithLoginInsteadOfRecord

// TimelinePage
<RecordCard isEditable={isPoster} ... />

// EmptyState
action={isPoster ? { label: '記録を追加', onClick: ... } : undefined}
```

---

## Security Baseline コンプライアンスサマリー（Unit 2）

| ルールID | パターン適用 |
|---------|------------|
| SECURITY-05 | ロール変更時の TypeScript 型による3値制約 |
| SECURITY-08 | ProtectedRoute（Unit 1）で /admin/users を admin 限定保護 |
| SECURITY-09 | 自己保護パターン（#2）で管理者の誤削除を防止 |
| SECURITY-15 | 楽観的更新パターン（#1）でエラー時トースト通知 |
