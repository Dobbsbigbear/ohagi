# コンポーネントメソッド定義 v2

## 新規型定義

```typescript
type UserRole = 'viewer' | 'poster' | 'admin'

interface AppUser {
  uid: string
  nickname: string
  email: string
  role: UserRole
  createdAt: string
}

interface LikeDoc {
  recordId: number
  count: number
}
```

## useAuthStore

```typescript
interface AuthState {
  firebaseUser: FirebaseUser | null
  appUser: AppUser | null
  isLoading: boolean
  isInitialized: boolean

  initialize: () => () => void          // onAuthStateChanged を登録し、unsubscribe を返す
  signInWithGoogle: () => Promise<void>
  signInWithYahoo: () => Promise<void>
  signOut: () => Promise<void>
}

// セレクター
export const selectRole = (s: AuthState): UserRole | null =>
  s.appUser?.role ?? null
export const selectIsLoggedIn = (s: AuthState): boolean =>
  s.firebaseUser !== null && s.isInitialized
```

## AuthService

```typescript
const AuthService = {
  signInWithGoogle(): Promise<UserCredential>
  signInWithYahoo(): Promise<UserCredential>
  signOut(): Promise<void>
  getCurrentUser(): FirebaseUser | null
  initializeFirebase(): FirebaseApp   // firebase.ts で初期化、アプリ起動時1回のみ
}
```

## UserService

```typescript
const UserService = {
  getUser(uid: string): Promise<AppUser | undefined>
  createUser(uid: string, data: Omit<AppUser, 'uid'>): Promise<void>
  updateRole(uid: string, role: UserRole): Promise<void>
  deleteUser(uid: string): Promise<void>
  getAllUsers(): Promise<AppUser[]>
  isFirstUser(): Promise<boolean>   // users コレクションが空なら true（初代管理者判定）
}
```

## LikeService

```typescript
const LikeService = {
  getLikeCount(recordId: number): Promise<number>
  incrementLike(recordId: number): Promise<number>   // 新しいカウントを返す
  hasLikedInSession(recordId: number): boolean       // sessionStorage を確認
  markLikedInSession(recordId: number): void         // sessionStorage に記録
}
```

## LoginPage

```typescript
// Props: なし
// State: isLoading: boolean, error: string | null
// Handlers:
//   handleGoogleLogin(): void
//   handleYahooLogin(): void
```

## NicknameSetupModal

```typescript
interface NicknameSetupModalProps {
  onComplete: () => void
}
// State: nickname: string, error: string | null, isSubmitting: boolean
// Handlers:
//   handleSubmit(): Promise<void>   // UserService.createUser → useAuthStore 更新
```

## AdminUsersPage

```typescript
// Props: なし
// State: users: AppUser[], isLoading: boolean
// Handlers:
//   handleRoleChange(uid: string, role: UserRole): Promise<void>
//   handleDelete(uid: string): void   // showConfirm → UserService.deleteUser
```

## LikeButton

```typescript
interface LikeButtonProps {
  recordId: number
}
// State: count: number, hasLiked: boolean, isLoading: boolean
// Handlers:
//   handleLike(): Promise<void>   // セッション確認 → インクリメント → 表示更新
```

## ProtectedRoute

```typescript
interface ProtectedRouteProps {
  requiredRoles: UserRole[]
  children: ReactNode
}
// 未ログイン: <Navigate to="/login" />
// ロール不足: <ForbiddenPage />
// 条件OK: children をレンダリング
```
