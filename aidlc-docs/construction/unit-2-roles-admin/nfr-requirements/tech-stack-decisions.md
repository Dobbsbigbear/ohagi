# Tech Stack Decisions — Unit 2: 権限制御 + 管理画面

## 新規パッケージ

なし。Unit 1 でインストール済みの依存関係のみ使用。

## 既存パッケージ活用

| パッケージ | 用途 |
|-----------|------|
| `zustand` | useAuthStore からロール取得 |
| `firebase` (Unit 1) | UserService 経由の Firestore 操作 |
| `lucide-react` | アイコン（LogOut, LogIn など） |

## アーキテクチャ決定

| 決定事項 | 選択 | 理由 |
|---------|------|------|
| ロール判定ロジック | コンポーネント内で `appUser?.role` を参照 | 単純な条件で十分。専用フックは不要 |
| BottomNav のログアウト | `useAuthStore.signOut()` 直接呼び出し | LoginPage での Google/Yahoo 選択と対称 |
| AdminUsersPage のロール表示名 | コンポーネント内定数 `ROLE_LABELS` | pages 間で共有不要なシンプルなマッピング |
| ロール変更の楽観的更新 | ローカル state 更新後に Firestore | UX 向上。失敗時はトーストで通知 |
