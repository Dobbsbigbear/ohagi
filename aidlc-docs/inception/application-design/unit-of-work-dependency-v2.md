# ユニット依存関係マトリクス v2 — ユーザー管理 & いいね機能

## 依存関係マトリクス

| 依存元 ↓ / 依存先 → | Unit 1: Firebase基盤 + 認証 | Unit 2: 権限制御 + 管理画面 | Unit 3: いいね機能 |
|--------------------|--------------------------|--------------------------|--------------------|
| **Unit 1**         | —                        | 不要                      | 不要               |
| **Unit 2**         | **必須**                  | —                        | 不要               |
| **Unit 3**         | **必須**                  | 不要                      | —                  |

## 依存関係の詳細

### Unit 2 → Unit 1（必須依存）

Unit 2 が Unit 1 に依存する理由：

| 依存コンポーネント | Unit 1 提供 | Unit 2 利用 |
|------------------|-------------|-------------|
| `useAuthStore` | 認証状態（`appUser`, `isInitialized`） | BottomNav・TimelinePage でのロール参照 |
| `AppUser` 型 | `role: UserRole` フィールド | `appUser.role === 'admin'` 判定 |
| `UserService` | `getAllUsers()`, `updateRole()`, `deleteUser()` | AdminUsersPage での操作 |
| `ProtectedRoute` | ルート保護コンポーネント | `/admin/users` の admin 限定アクセス |
| Firebase `db` | Firestore 接続 | UserService 経由の Firestore 操作 |

### Unit 3 → Unit 1（必須依存）

Unit 3 が Unit 1 に依存する理由：

| 依存コンポーネント | Unit 1 提供 | Unit 3 利用 |
|------------------|-------------|-------------|
| Firebase `db` | Firestore 接続 | LikeService での likes コレクション操作 |
| `LikeDoc` 型基盤 | `types/index.ts` への追加先 | LikeDoc 型の追加（Unit 3 が変更） |
| Firebase SDK | `firebase/firestore` モジュール | `doc()`, `getDoc()`, `setDoc()`, `runTransaction()` |

### Unit 2 と Unit 3 の関係（独立）

- Unit 2 と Unit 3 は互いに依存しない
- 両ユニットは Unit 1 完了後に **並行実装可能**
- ただし `TimelinePage.tsx` を両ユニットが変更するため、実装時はマージ競合に注意

## 実装制約

```
Unit 1（Firebase基盤 + 認証）
├── 完了条件: firebase.ts, AuthService, UserService, useAuthStore が動作可能
├── テスト: AuthService, UserService, useAuthStore の単体テストが全パス
└── 完了後 ↓

Unit 2（権限制御 + 管理画面）    Unit 3（いいね機能）
├── 開始条件: Unit 1 完了         ├── 開始条件: Unit 1 完了
├── 独立して実装可能               ├── 独立して実装可能
└── TimelinePage.tsx 変更あり     └── TimelinePage.tsx 変更あり
                                         ↑ マージ時に統合が必要
```

## TimelinePage.tsx マージ戦略

Unit 2 と Unit 3 は同じファイル `src/pages/TimelinePage.tsx` を変更する。

**推奨手順**:
1. Unit 2 を先に完成させ、TimelinePage に編集・削除ボタンのロール制御を追加
2. Unit 3 実装時は Unit 2 適用済みの TimelinePage をベースに LikeButton を追加
3. 受け入れテスト `US-05_timeline/timeline.feature` は Unit 2 と Unit 3 の変更を統合して更新

## 共有リソース

| リソース | Unit 1 | Unit 2 | Unit 3 |
|---------|--------|--------|--------|
| `src/types/index.ts` | 追加（UserRole, AppUser） | 参照のみ | 追加（LikeDoc） |
| `src/pages/TimelinePage.tsx` | 参照のみ | 変更（ロール制御） | 変更（LikeButton） |
| Firebase Emulator | 提供 | 使用 | 使用 |
