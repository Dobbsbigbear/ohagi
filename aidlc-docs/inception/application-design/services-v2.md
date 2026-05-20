# サービス定義 v2

## Firebase 設定ファイル

### `client/src/lib/firebase.ts`
- Firebase SDK の初期化（`initializeApp`）
- `auth`（FirebaseAuth）・`db`（Firestore）のエクスポート
- 環境変数（`VITE_FIREBASE_*`）から設定値を読み込み

## AuthService (`client/src/services/AuthService.ts`)

**責務**: Firebase Authentication 操作のラッパー

| メソッド | 処理 |
|---------|------|
| `signInWithGoogle()` | `GoogleAuthProvider` で `signInWithPopup` |
| `signInWithYahoo()` | `OAuthProvider('yahoo.com')` で `signInWithPopup` |
| `signOut()` | Firebase `signOut` |
| `getCurrentUser()` | `auth.currentUser` を返す |

## UserService (`client/src/services/UserService.ts`)

**責務**: Firestore `users/{uid}` ドキュメントの CRUD

| メソッド | Firestore 操作 |
|---------|--------------|
| `getUser(uid)` | `getDoc(doc(db, 'users', uid))` |
| `createUser(uid, data)` | `setDoc(doc(db, 'users', uid), {...data, uid})` |
| `updateRole(uid, role)` | `updateDoc(doc(db, 'users', uid), { role })` |
| `deleteUser(uid)` | `deleteDoc(doc(db, 'users', uid))` |
| `getAllUsers()` | `getDocs(collection(db, 'users'))` |
| `isFirstUser()` | `users` コレクションのカウントが 0 なら true |

## LikeService (`client/src/services/LikeService.ts`)

**責務**: Firestore `likes/record_{recordId}` ドキュメントの CRUD + sessionStorage 管理

| メソッド | 処理 |
|---------|------|
| `getLikeCount(recordId)` | `getDoc(doc(db, 'likes', 'record_${recordId}'))` → `count` フィールド |
| `incrementLike(recordId)` | `runTransaction` で count を +1（ドキュメントが存在しない場合は作成） |
| `hasLikedInSession(recordId)` | `sessionStorage.getItem('liked_${recordId}')` !== null |
| `markLikedInSession(recordId)` | `sessionStorage.setItem('liked_${recordId}', '1')` |

## useAuthStore (`client/src/stores/useAuthStore.ts`)

**責務**: 認証状態のグローバル管理（Zustand）

**初期化フロー**:
1. `AppLayout.useEffect` で `initialize()` を呼び出し
2. `onAuthStateChanged` でユーザー変更を監視
3. ログイン時: `UserService.getUser(uid)` で AppUser を取得
4. AppUser が存在しない場合（初回ログイン）: `isFirstLogin: true` フラグを立てる
5. `NicknameSetupModal` が表示され、ニックネーム入力後に `UserService.createUser()` でドキュメント作成
6. 初代ユーザーは `UserService.isFirstUser()` が true なら role を `'admin'` に設定

**ログインフロー**:
1. `signInWithGoogle()` / `signInWithYahoo()` 呼び出し
2. Firebase Auth 成功 → `onAuthStateChanged` がトリガー
3. useAuthStore が自動的に AppUser を取得
4. `LoginPage` はリダイレクト処理のみ担当

## Firestore セキュリティルール（概要）

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // users: 読み取りは認証済みユーザー、書き込みは本人または管理者
    match /users/{uid} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == uid;
      allow update, delete: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // likes: 誰でも読み取り可、書き込みは誰でも可（カウントのみ）
    match /likes/{docId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```
