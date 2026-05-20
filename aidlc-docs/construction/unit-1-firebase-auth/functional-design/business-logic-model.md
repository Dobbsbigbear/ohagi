# ビジネスロジックモデル — Unit 1: Firebase基盤 + 認証

## 1. アプリ起動・認証状態初期化フロー

```
アプリ起動（App.tsx レンダリング）
  └─► AppLayout マウント
        └─► useEffect: useAuthStore.initialize() 呼び出し
              └─► onAuthStateChanged サブスクリプション開始
                    │
                    ├─► [サブスクリプション受信]
                    │     ├─► user = null
                    │     │     └─► authStore: firebaseUser=null, appUser=null, isInitialized=true
                    │     │
                    │     └─► user = FirebaseUser
                    │           └─► UserService.getUser(user.uid)
                    │                 ├─► AppUser が存在する
                    │                 │     └─► authStore: firebaseUser=user, appUser=AppUser, isInitialized=true
                    │                 │
                    │                 └─► AppUser が存在しない（初回ログイン）
                    │                       └─► authStore: firebaseUser=user, appUser=null, isInitialized=true
                    │                             └─► NicknameSetupModal 表示トリガー
                    │
                    └─► [AppLayout アンマウント時]
                          └─► unsubscribe() 呼び出し
```

---

## 2. ログインフロー

```
LoginPage 表示
  │
  ├─► [Google ボタンタップ]
  │     └─► useAuthStore.signInWithGoogle()
  │           └─► AuthService.signInWithGoogle()
  │                 └─► Firebase signInWithPopup(GoogleAuthProvider)
  │                       ├─► [成功] onAuthStateChanged が自動発火 → 初期化フロー(2)へ
  │                       │         LoginPage: navigate('/') へリダイレクト
  │                       └─► [失敗] LoginPage にエラーメッセージ表示（BR-04参照）
  │
  └─► [Yahoo ボタンタップ]
        └─► useAuthStore.signInWithYahoo()
              └─► AuthService.signInWithYahoo()
                    └─► Firebase signInWithPopup(OAuthProvider('yahoo.com'))
                          ├─► [成功] 同上
                          └─► [失敗] 同上
```

---

## 3. 初回ログイン・ニックネーム設定フロー

```
AppUser が存在しない状態（firebaseUser != null, appUser == null, isInitialized == true）
  └─► AppLayout: NicknameSetupModal を表示

NicknameSetupModal
  └─► [ニックネーム入力 → 送信]
        └─► バリデーション（BR-01）
              ├─► [NG] エラーメッセージ表示（モーダル内）
              └─► [OK] UserService.isFirstUser() 確認
                          ├─► [true] role = 'admin'
                          └─► [false] role = 'viewer'
                                └─► UserService.createUser(uid, { nickname, email, role, createdAt })
                                      └─► authStore.appUser を更新（BR-08）
                                            └─► onComplete() 呼び出し → モーダルを閉じる
```

---

## 4. ProtectedRoute アクセス制御フロー

```
ProtectedRoute({ requiredRoles, children }) レンダリング
  │
  ├─► isInitialized === false
  │     └─► 全画面スピナー表示（認証確認中）
  │
  ├─► isInitialized === true AND firebaseUser === null
  │     └─► <Navigate to="/login" /> にリダイレクト
  │
  ├─► isInitialized === true AND firebaseUser != null AND appUser === null
  │     └─► 全画面スピナー表示（AppUser 取得中）
  │
  ├─► appUser.role が requiredRoles に含まれない
  │     └─► <ForbiddenPage /> を表示
  │
  └─► appUser.role が requiredRoles に含まれる
        └─► children をレンダリング
```

---

## 5. ログアウトフロー

```
BottomNav「ログアウト」タップ
  └─► useAuthStore.signOut()
        └─► AuthService.signOut()
              └─► Firebase signOut()
                    └─► onAuthStateChanged(null) 発火
                          └─► authStore: firebaseUser=null, appUser=null（isInitialized=true のまま）
                                └─► 閲覧ページはそのまま表示継続
```

---

## 6. Firebase SDK 初期化モデル

```
モジュールロード時（src/lib/firebase.ts）
  └─► initializeApp(firebaseConfig)  // VITE_FIREBASE_* 環境変数から設定読み込み
        ├─► auth = getAuth(app)
        └─► db = getFirestore(app)

テスト時（Emulator 接続）:
  └─► connectAuthEmulator(auth, 'http://127.0.0.1:9099')
  └─► connectFirestoreEmulator(db, '127.0.0.1', 8080)
  ※ VITE_USE_EMULATOR=true の場合のみ接続
```
