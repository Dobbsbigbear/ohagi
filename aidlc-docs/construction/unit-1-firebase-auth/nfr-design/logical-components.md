# 論理コンポーネント — Unit 1: Firebase基盤 + 認証

## コンポーネント構成図

```
[ブラウザ]
  ├─ React Error Boundary（グローバルエラーハンドラー）
  │   └─ App（React Router）
  │       ├─ AppLayout
  │       │   ├─ useAuthStore（Zustand）
  │       │   │   ├─ AuthService → Firebase Auth SDK
  │       │   │   └─ UserService → Firebase Firestore SDK
  │       │   └─ NicknameSetupModal（条件付き）
  │       │
  │       ├─ ProtectedRoute（ルートガード）
  │       ├─ LoginPage
  │       └─ ForbiddenPage
  │
  └─ src/lib/firebase.ts（SDK 初期化）
      ├─ 環境変数バリデーター（Fail Fast）
      ├─ Emulator 注入（VITE_USE_EMULATOR=true 時）
      ├─ Firebase Auth インスタンス（auth）
      └─ Firestore インスタンス（db）

[外部サービス]
  ├─ Firebase Authentication（本番）
  ├─ Cloud Firestore（本番）
  └─ Firebase Auth/Firestore Emulator（開発・テスト）
```

---

## 各論理コンポーネントの詳細

### 環境変数バリデーター

| 属性 | 内容 |
|------|------|
| 配置 | `src/lib/firebase.ts`（モジュールトップレベル） |
| 実行タイミング | アプリ初回ロード時（一度だけ） |
| 成功時 | Firebase SDK 初期化へ続行 |
| 失敗時 | `Error` をスロー → React Error Boundary が捕捉 |
| パターン | Fail Fast (#1) |

---

### Firebase SDK 初期化モジュール（`src/lib/firebase.ts`）

| 属性 | 内容 |
|------|------|
| 役割 | Firebase App の初期化と `auth`, `db` のシングルトンエクスポート |
| Emulator 接続 | `VITE_USE_EMULATOR=true` 時に `connectAuthEmulator`, `connectFirestoreEmulator` を呼び出し |
| エクスポート | `auth: Auth`, `db: Firestore` |
| 依存関係 | なし（最初にロードされる） |

---

### AuthService

| 属性 | 内容 |
|------|------|
| 役割 | Firebase Auth 操作のラッパー |
| 依存関係 | `firebase/auth`, `src/lib/firebase.ts`（auth） |
| メソッド | `signInWithGoogle()`, `signInWithYahoo()`, `signOut()`, `getCurrentUser()` |
| エラー処理 | Firebase Auth エラーをそのまま上位（useAuthStore）へ伝播 |

---

### UserService

| 属性 | 内容 |
|------|------|
| 役割 | Firestore `users` コレクションの CRUD |
| 依存関係 | `firebase/firestore`, `src/lib/firebase.ts`（db） |
| メソッド | `getUser()`, `createUser()`, `updateRole()`, `deleteUser()`, `getAllUsers()`, `isFirstUser()` |
| エラー処理 | Firestore エラーをそのまま上位へ伝播 |

---

### useAuthStore（Zustand）

| 属性 | 内容 |
|------|------|
| 役割 | 認証状態のグローバル管理、コンポーネントへの状態配信 |
| 依存関係 | AuthService, UserService |
| 状態 | `firebaseUser`, `appUser`, `isLoading`, `isInitialized` |
| アクション | `initialize()`, `signInWithGoogle()`, `signInWithYahoo()`, `signOut()` |
| パターン | Observer（onAuthStateChanged） |

---

### React Error Boundary

| 属性 | 内容 |
|------|------|
| 役割 | Fail Fast スローなど未処理例外の捕捉とユーザーへの安全なフィードバック |
| 配置 | `src/main.tsx` の最外層 |
| フォールバック UI | 「予期しないエラーが発生しました。ページを再読み込みしてください。」 |
| ログ | `console.error` でスタックトレースを記録（ユーザーには非表示） |
| パターン | エラー境界（#4） |

---

### ProtectedRoute

| 属性 | 内容 |
|------|------|
| 役割 | ロールベースルート保護（UI層）|
| 依存関係 | useAuthStore |
| 表示分岐 | スピナー / Navigate("/login") / ForbiddenPage / children |
| パターン | 二層アクセス制御（#2 の UI 層） |

---

### Firebase Emulator（テスト用インフラ）

| 属性 | 内容 |
|------|------|
| 役割 | ローカル開発・全テストでの Firebase 代替 |
| Auth Emulator | `http://127.0.0.1:9099` |
| Firestore Emulator | `http://127.0.0.1:8080` |
| 接続条件 | `VITE_USE_EMULATOR=true` |
| テスト前処理 | 各テストで Firestore データをリセット（`clearFirestoreData` または `deleteCollection`） |

---

## コンポーネント間依存関係

```
firebase.ts
  ↑ 依存
  AuthService ← useAuthStore ← AppLayout
  UserService ← useAuthStore    LoginPage
                              ← ProtectedRoute
                              ← NicknameSetupModal
                                AdminUsersPage (Unit 2)
```

**注意**: Unit 2 の AdminUsersPage は UserService に直接依存するが、Unit 2 の実装時に追加される。Unit 1 完了時点では UserService のインターフェースのみ確定していれば良い。
