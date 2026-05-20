# ドメインエンティティ — Unit 1: Firebase基盤 + 認証

## エンティティ一覧

### UserRole（値オブジェクト）

```
UserRole = 'viewer' | 'poster' | 'admin'
```

| 値 | 意味 | 記録操作 | ユーザー管理 |
|----|------|---------|------------|
| `viewer` | 閲覧者（デフォルト） | 不可 | 不可 |
| `poster` | 投稿者 | 追加・編集・削除 | 不可 |
| `admin` | 管理者 | 全権限 | 全権限 |

**デフォルト**: 新規ユーザーは `viewer`。ただし users コレクションが空の場合（初代ユーザー）は `admin`。

---

### AppUser（エンティティ）

Firestore コレクション: `users/{uid}`

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `uid` | string | ✓ | Firebase Auth の UID（ドキュメントIDと同一） |
| `nickname` | string | ✓ | アプリ内表示名（1〜20文字、記号不可） |
| `email` | string | ✓ | Firebase Auth から取得したメールアドレス |
| `role` | UserRole | ✓ | アクセス権限ロール |
| `createdAt` | string | ✓ | ISO 8601 形式（例: "2026-05-20T00:00:00Z"） |

**不変条件**:
- `uid` は Firebase Auth の UID と必ず一致する
- `nickname` はニックネームバリデーションルールを満たす
- `role` は必ず 3つの値のいずれか

---

### AuthState（ストア状態）

useAuthStore が管理する認証状態。

| フィールド | 型 | 説明 |
|-----------|-----|------|
| `firebaseUser` | FirebaseUser \| null | Firebase SDK が提供するユーザーオブジェクト |
| `appUser` | AppUser \| null | Firestore から取得したアプリユーザー情報 |
| `isLoading` | boolean | OAuth 操作（サインイン・サインアウト）の実行中フラグ |
| `isInitialized` | boolean | onAuthStateChanged の初回解決完了フラグ |

**状態の組み合わせ**:

| `isInitialized` | `firebaseUser` | `appUser` | 意味 |
|----------------|----------------|-----------|------|
| false | any | any | 認証状態確認中 → 全画面スピナー表示 |
| true | null | null | 未ログイン（閲覧者相当） |
| true | 非null | null | 初回ログイン → NicknameSetupModal 表示 |
| true | 非null | 非null | ログイン済み |

---

### エンティティ関係図

```
Firebase Auth (外部システム)
    |
    | uid, email
    v
FirebaseUser ──────── useAuthStore.firebaseUser
                              |
                              | uid で Firestore 参照
                              v
AppUser ─────────────── useAuthStore.appUser
 ├── uid (= Firebase Auth uid)
 ├── nickname
 ├── email
 ├── role: UserRole
 └── createdAt
```
