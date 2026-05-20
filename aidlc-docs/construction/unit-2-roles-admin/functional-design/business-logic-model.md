# ビジネスロジックモデル — Unit 2: 権限制御 + 管理画面

## 1. BottomNav 表示制御フロー

```
BottomNav レンダリング
  └─► useAuthStore から appUser.role を取得
        │
        ├─► role = 'poster' or 'admin'（ログイン済み・投稿権限あり）
        │     └─► 6アイテム表示:
        │           [ホーム, 記録を追加, グラフ, タイムライン, 写真, ログアウト]
        │
        └─► role = 'viewer' or 未ログイン
              └─► 5アイテム表示:
                    [ホーム, ログイン, グラフ, タイムライン, 写真]
                    （「記録を追加」の位置に「ログイン」リンクを表示）
```

**ログアウト処理**:
```
「ログアウト」タップ
  └─► useAuthStore.signOut()
        └─► Firebase signOut → store リセット
              └─► BottomNav が再レンダリング → 「ログイン」表示に切り替わる
```

---

## 2. TimelinePage ロール別表示制御フロー

```
RecordCard レンダリング
  └─► useAuthStore から appUser を取得
        │
        ├─► appUser.role = 'poster' or 'admin'
        │     └─► 編集ボタン・削除ボタンを表示
        │
        └─► appUser = null or role = 'viewer'
              └─► 編集ボタン・削除ボタンを非表示（レンダリングしない）
```

**空状態の「記録を追加」ボタン**:
```
EmptyState レンダリング（records.length === 0）
  └─► appUser.role = 'poster' or 'admin'
        ├─► true → 「記録を追加」ボタンを表示
        └─► false → ボタンを非表示（メッセージのみ表示）
```

---

## 3. AdminUsersPage ユーザー管理フロー

```
AdminUsersPage マウント
  └─► UserService.getAllUsers() でユーザー一覧取得
        ├─► 成功 → users ステートに保存 → カードリスト表示
        └─► 失敗 → エラーメッセージ表示

ロール変更フロー:
  └─► ユーザーカードのドロップダウンで新しいロールを選択
        └─► UserService.updateRole(uid, newRole)
              ├─► 成功 → users ステートをローカルで更新（再fetch不要）
              └─► 失敗 → エラートースト表示

ユーザー削除フロー:
  └─► 削除ボタンをタップ
        └─► ConfirmDialog で確認
              ├─► キャンセル → 何もしない
              └─► OK → UserService.deleteUser(uid)
                          ├─► 成功 → users ステートからローカルで除去
                          └─► 失敗 → エラートースト表示
```

---

## 4. 自分自身の削除・ロール変更に関する制約

- 管理者が自分自身を削除・ダウングレードすることを**UI上で防止**する
- 自分自身の uid = `useAuthStore.appUser.uid` と比較して、一致する場合はボタンを disabled にする
```
