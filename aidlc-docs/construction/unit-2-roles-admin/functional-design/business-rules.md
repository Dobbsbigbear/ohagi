# ビジネスルール — Unit 2: 権限制御 + 管理画面

## BR-U2-01: BottomNav の「記録を追加」表示条件

| 条件 | 表示内容 |
|------|---------|
| `appUser.role` が `'poster'` or `'admin'` | 「記録を追加」ボタン（/record へのリンク） |
| 未ログイン or `'viewer'` | 「ログイン」リンク（/login へのリンク） |

**ログアウトリンクの表示**:
- `firebaseUser !== null`（ログイン済み）の場合のみ「ログアウト」を表示

---

## BR-U2-02: TimelinePage の編集・削除ボタン表示条件

| 条件 | 編集ボタン | 削除ボタン |
|------|----------|---------|
| `appUser.role` が `'poster'` or `'admin'` | 表示 | 表示 |
| 未ログイン (`appUser = null`) | 非表示 | 非表示 |
| `'viewer'` ロール | 非表示 | 非表示 |

---

## BR-U2-03: TimelinePage 空状態の「記録を追加」ボタン表示条件

- `appUser.role` が `'poster'` or `'admin'` の場合のみ「記録を追加」ボタンを表示
- それ以外はメッセージ（「まだ記録がありません」）のみ表示

---

## BR-U2-04: AdminUsersPage のロール変更制約

- 管理者が **自分自身**（`uid === appUser.uid`）のロールを変更することを UI 上で禁止
  - ドロップダウンを disabled にする
- ロールの選択肢: `viewer` / `poster` / `admin` の3値

---

## BR-U2-05: AdminUsersPage の削除制約

- 管理者が **自分自身**（`uid === appUser.uid`）を削除することを UI 上で禁止
  - 削除ボタンを disabled にする（または非表示）

---

## BR-U2-06: AdminUsersPage へのアクセス制御

- `requiredRoles={['admin']}` の ProtectedRoute で保護（Unit 1 の ProtectedRoute を利用）
- admin 以外がアクセスしようとすると ForbiddenPage を表示
- この制御は Unit 1 の ProtectedRoute + App.tsx で既に実装済み

---

## BR-U2-07: ロール表示名

| 値 | 表示名（日本語） |
|----|--------------|
| `viewer` | 閲覧者 |
| `poster` | 投稿者 |
| `admin` | 管理者 |
