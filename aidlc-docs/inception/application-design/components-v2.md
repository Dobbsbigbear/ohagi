# コンポーネント定義 v2 — 追加・変更コンポーネント

## 新規コンポーネント

### useAuthStore（Zustand ストア）
- **目的**: Firebase Auth の認証状態をアプリ全体で管理
- **責務**:
  - Firebase Auth の onAuthStateChanged リスナーを管理
  - ログイン済みユーザーの AppUser（Firestore から取得）を保持
  - Google / Yahoo ログイン・ログアウト操作を提供
  - 初回ログイン時のユーザードキュメント作成をトリガー

### AuthService
- **目的**: Firebase Authentication の操作をカプセル化
- **責務**:
  - Google OAuth プロバイダーでのサインイン
  - Yahoo OAuth プロバイダーでのサインイン
  - サインアウト
  - Firebase SDK の初期化設定の保持

### UserService
- **目的**: Firestore の `users` コレクションの CRUD
- **責務**:
  - ユーザードキュメントの取得・作成・更新・削除
  - 全ユーザー一覧取得（管理者機能用）
  - ロール変更

### LikeService
- **目的**: Firestore の `likes` コレクションの CRUD
- **責務**:
  - 指定記録のいいね数取得
  - いいね数のインクリメント（+1）
  - sessionStorage との連携で二重いいね防止

### LoginPage（`/login`）
- **目的**: ログイン画面
- **責務**:
  - Google ログインボタン・Yahoo ログインボタン表示
  - ログイン処理中のローディング表示
  - ログイン成功後のリダイレクト

### NicknameSetupModal
- **目的**: 初回ログイン時のニックネーム設定モーダル
- **責務**:
  - 初回ログイン検出（Firestore にユーザードキュメントが存在しない場合）
  - ニックネーム入力・バリデーション（1〜20文字）
  - Firestore への保存

### AdminUsersPage（`/admin/users`）
- **目的**: ユーザー管理画面（システム管理者専用）
- **責務**:
  - ユーザー一覧表示（ニックネーム・メール・ロール）
  - ロール変更（セレクトボックス）
  - ユーザー削除（確認ダイアログ付き）

### LikeButton
- **目的**: いいねボタン（カウント付き）
- **責務**:
  - 現在のいいね数表示
  - いいねボタンクリック → LikeService 経由でインクリメント
  - sessionStorage で同一タブ内の二重いいね防止
  - いいね済み状態のビジュアルフィードバック

### ProtectedRoute
- **目的**: ロールベースのルート保護
- **責務**:
  - 必要ロールを props で受け取る
  - 未ログイン → `/login` へリダイレクト
  - 権限不足（ログイン済みだがロール不一致） → 403 画面表示
  - 条件を満たす場合は children をレンダリング

### ForbiddenPage（403画面）
- **目的**: 権限不足時の表示
- **責務**: 「このページへのアクセス権限がありません」メッセージ表示

## 変更対象コンポーネント

### App.tsx（変更）
- `/login` ルート追加（LoginPage）
- `/admin/users` ルート追加（ProtectedRoute + AdminUsersPage）
- `/record` を ProtectedRoute（poster/admin）で保護
- AppLayout の初期化で useAuthStore の initialize() を呼び出し

### AppLayout.tsx（変更）
- useAuthStore の initialize() を useEffect で呼び出し
- NicknameSetupModal を条件付きレンダリング

### BottomNav.tsx（変更）
- useAuthStore でログイン状態・ロールを取得
- 未ログイン時: 「ログイン」リンクを表示
- ログイン済み時: 「ログアウト」リンクを表示
- 閲覧者（viewer）: 「記録追加」ボタンを非表示
- 投稿者・管理者: 「記録追加」ボタンを表示

### TimelinePage.tsx（変更）
- useAuthStore でロールを取得
- 投稿者・管理者のみ: 編集・削除ボタンを表示
- 各記録カードに LikeButton を追加

### RecordFormPage.tsx（変更）
- 直接の変更なし（ProtectedRoute でルート保護するため）
