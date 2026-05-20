# フロントエンドコンポーネント設計 — Unit 1: Firebase基盤 + 認証

## コンポーネント階層

```
App（ルーター）
├─ AppLayout（全ページ共通ラッパー）
│   ├─ NicknameSetupModal（条件付き表示）
│   └─ BottomNav（既存 - Unit 2 で変更予定）
│
├─ LoginPage（/login）
│
├─ ForbiddenPage（/forbidden）
│
└─ ProtectedRoute（ルートガード）
    ├─ 全画面スピナー（isInitialized=false 時）
    ├─ Navigate to="/login"（未認証時）
    ├─ ForbiddenPage（ロール不足時）
    └─ children（条件OK時）
```

---

## AppLayout（変更）

**役割**: 全ページ共通ラッパー。認証状態の初期化と NicknameSetupModal の表示制御。

**状態**:
```typescript
// useAuthStore から取得（直接 state は持たない）
const { isInitialized, firebaseUser, appUser, initialize } = useAuthStore()
```

**初期化**:
```typescript
useEffect(() => {
  const unsubscribe = initialize()
  return unsubscribe  // アンマウント時にサブスクリプション解除
}, [])
```

**NicknameSetupModal 表示条件**:
```typescript
const showNicknameModal = isInitialized && firebaseUser !== null && appUser === null
```

**レンダリング**:
```
<div>
  {children}
  {showNicknameModal && <NicknameSetupModal onComplete={...} />}
</div>
```

---

## LoginPage（新規）

**ルート**: `/login`

**Props**: なし

**ローカル状態**:
| 変数 | 型 | 初期値 | 説明 |
|------|----|--------|------|
| `isLoading` | boolean | false | ログイン処理中フラグ |
| `error` | string \| null | null | エラーメッセージ |

**useAuthStore から取得**:
- `signInWithGoogle`
- `signInWithYahoo`
- `firebaseUser`（ログイン済みなら `/` へリダイレクト）

**イベントハンドラー**:

```typescript
handleGoogleLogin = async () => {
  setIsLoading(true)
  setError(null)
  try {
    await signInWithGoogle()
    navigate('/')
  } catch (e) {
    setError(mapFirebaseError(e))  // BR-04 のエラーマッピング
  } finally {
    setIsLoading(false)
  }
}
```

**レンダリング構成**:
```
<div>
  <h1>おはぎ成長記録</h1>
  {error && <p role="alert">{error}</p>}
  <button onClick={handleGoogleLogin} disabled={isLoading}>
    Google でログイン
  </button>
  <button onClick={handleYahooLogin} disabled={isLoading}>
    Yahoo! でログイン
  </button>
  {isLoading && <スピナー />}
</div>
```

**ナビゲーション**:
- ログイン済みユーザーが `/login` を開いた場合は `/` へリダイレクト

---

## ForbiddenPage（新規）

**ルート**: `/forbidden`（ProtectedRoute 内でもレンダリング）

**Props**: なし、状態なし

**レンダリング**:
```
<div>
  <h1>403 Forbidden</h1>
  <p>このページを表示する権限がありません。</p>
  <button onClick={() => navigate('/')}>ホームへ戻る</button>
</div>
```

---

## NicknameSetupModal（新規）

**表示条件**: `firebaseUser != null && appUser == null`（AppLayout で制御）

**Props**:
```typescript
interface NicknameSetupModalProps {
  onComplete: () => void
}
```

**ローカル状態**:
| 変数 | 型 | 初期値 | 説明 |
|------|----|--------|------|
| `nickname` | string | '' | 入力値 |
| `error` | string \| null | null | バリデーションエラー |
| `isSubmitting` | boolean | false | 送信処理中フラグ |

**バリデーション（BR-01）**:
```typescript
validateNickname = (value: string): string | null => {
  if (!value.trim()) return 'ニックネームを入力してください'
  if (value.length > 20) return 'ニックネームは20文字以内で入力してください'
  if (!/^[a-zA-Z0-9ぁ-ゖァ-ヺ一-鿿]+$/.test(value))
    return 'ニックネームに記号は使用できません'
  return null
}
```

**送信処理**:
```typescript
handleSubmit = async () => {
  const validationError = validateNickname(nickname)
  if (validationError) { setError(validationError); return }

  setIsSubmitting(true)
  const isFirst = await UserService.isFirstUser()
  const role = isFirst ? 'admin' : 'viewer'
  await UserService.createUser(firebaseUser.uid, {
    nickname, email: firebaseUser.email, role,
    createdAt: new Date().toISOString()
  })
  // useAuthStore.appUser を更新
  onComplete()
}
```

**レンダリング**: モーダルオーバーレイ（閉じるボタンなし。必ずニックネームを設定するまでブロック）

---

## ProtectedRoute（新規）

**Props**:
```typescript
interface ProtectedRouteProps {
  requiredRoles: UserRole[]
  children: ReactNode
}
```

**ロジック**:
```typescript
const { isInitialized, firebaseUser, appUser } = useAuthStore()

if (!isInitialized || (firebaseUser && !appUser)) {
  return <FullScreenSpinner />  // 認証確認中
}
if (!firebaseUser) {
  return <Navigate to="/login" replace />
}
if (!requiredRoles.includes(appUser.role)) {
  return <ForbiddenPage />
}
return <>{children}</>
```

**使用例（App.tsx）**:
```tsx
<Route
  path="/record"
  element={
    <ProtectedRoute requiredRoles={['poster', 'admin']}>
      <RecordPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/users"
  element={
    <ProtectedRoute requiredRoles={['admin']}>
      <AdminUsersPage />
    </ProtectedRoute>
  }
/>
```

---

## FullScreenSpinner（内部ユーティリティ）

**使用箇所**: ProtectedRoute 内（isInitialized=false 時）

**レンダリング**:
```tsx
<div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  <div className="spinner" aria-label="読み込み中" />
</div>
```

---

## useAuthStore セレクター使用ガイドライン

各コンポーネントでの useAuthStore 利用パターン：

```typescript
// ログイン状態だけ必要な場合
const isLoggedIn = useAuthStore(selectIsLoggedIn)

// ロールだけ必要な場合
const role = useAuthStore(selectRole)

// 複数のフィールドが必要な場合
const { appUser, isInitialized } = useAuthStore()
```
