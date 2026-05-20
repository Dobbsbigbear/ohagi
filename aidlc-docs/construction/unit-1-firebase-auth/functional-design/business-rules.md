# ビジネスルール — Unit 1: Firebase基盤 + 認証

## BR-01: ニックネームバリデーション

| ルール | 詳細 |
|--------|------|
| **最小文字数** | 1文字以上 |
| **最大文字数** | 20文字以下 |
| **許可文字** | 英字、数字、ひらがな、カタカナ、漢字 |
| **禁止文字** | 記号（! @ # $ % ^ & * など）、空白のみの文字列 |
| **適用タイミング** | NicknameSetupModal 送信時 |

**バリデーション正規表現**: `/^[a-zA-Z0-9぀-ゟ゠-ヿ一-鿿]{1,20}$/`

**エラーメッセージ**:
- 空の場合: 「ニックネームを入力してください」
- 文字数超過: 「ニックネームは20文字以内で入力してください」
- 禁止文字: 「ニックネームに記号は使用できません」

---

## BR-02: 初代ユーザーの自動管理者昇格

**条件**: ログイン時に `users` コレクションが空（`isFirstUser() === true`）

**処理**:
1. 新規ユーザーのロールを `'admin'` に設定（デフォルトの `'viewer'` を上書き）
2. NicknameSetupModal でニックネーム入力完了後に `UserService.createUser()` で `role: 'admin'` のドキュメント作成

**注意**: `isFirstUser()` の判定は Firestore の読み取りを伴うため、ニックネーム入力後の `createUser` 直前に確認する。

---

## BR-03: ルートアクセス制御

| ルート | 必要ロール | 未ログイン時 | ロール不足時 |
|--------|----------|-----------|-----------|
| `/` (グラフ) | 不要 | アクセス可 | N/A |
| `/timeline` | 不要 | アクセス可 | N/A |
| `/gallery` | 不要 | アクセス可 | N/A |
| `/login` | 不要 | アクセス可 | N/A |
| `/record` | poster, admin | `/login` へリダイレクト | `/forbidden` へ遷移 |
| `/admin/users` | admin | `/login` へリダイレクト | `/forbidden` へ遷移 |

**認証状態確認中** (`isInitialized === false`): 全画面スピナーを表示。ルート判定は行わない。

---

## BR-04: ログインフロー

1. LoginPage で Google または Yahoo ボタンをタップ
2. ポップアップが開き、OAuth 認証を実行
3. **成功時**: `onAuthStateChanged` が発火 → useAuthStore が AppUser を取得 → ホーム (`/`) へ遷移
4. **初回ログイン時** (AppUser が存在しない): NicknameSetupModal を表示
5. **失敗時**: LoginPage にエラーメッセージを表示（ページ内のエラーエリア）

**エラーケースとメッセージ**:
| エラーコード | 表示メッセージ |
|-------------|-------------|
| `auth/popup-blocked` | 「ポップアップがブロックされました。ブラウザの設定を確認してください。」 |
| `auth/popup-closed-by-user` | 「ログインをキャンセルしました。」 |
| `auth/network-request-failed` | 「ネットワークエラーが発生しました。接続を確認してください。」 |
| その他 | 「ログインに失敗しました。もう一度お試しください。」 |

---

## BR-05: ログアウトフロー

1. BottomNav の「ログアウト」をタップ
2. `useAuthStore.signOut()` を呼び出し
3. Firebase Auth サインアウト実行
4. `useAuthStore` の `firebaseUser`, `appUser` を null にリセット
5. ホーム (`/`) へ遷移（またはそのまま閲覧ページに留まる）

---

## BR-06: ユーザー削除（管理者）

**削除範囲**: Firestore の `users/{uid}` ドキュメントのみ

**処理**:
1. AdminUsersPage で削除ボタンをタップ
2. ConfirmDialog で確認
3. `UserService.deleteUser(uid)` で Firestore ドキュメントを削除
4. Firebase Authentication のアカウントは削除しない

**削除後の挙動**: 削除されたユーザーが次回ログインすると、AppUser が存在しないため初回ログイン扱い（NicknameSetupModal が表示される）。ただし `isFirstUser()` は false のため `viewer` として再登録。

---

## BR-07: 認証状態の初期化タイミング

- `AppLayout.useEffect` で `useAuthStore.initialize()` を1回だけ呼び出す
- `initialize()` は `onAuthStateChanged` のサブスクリプションを開始し、unsubscribe 関数を返す
- コンポーネントのアンマウント時に unsubscribe を呼び出してリークを防ぐ
- アプリ全体で Firebase SDK は1回だけ初期化される（`src/lib/firebase.ts` でモジュールレベルで実行）

---

## BR-08: ニックネーム設定後の状態更新

NicknameSetupModal で送信完了後:
1. `UserService.createUser()` で Firestore にドキュメント作成
2. `useAuthStore.appUser` を作成したデータで更新（Firestore の再読み取り不要）
3. `NicknameSetupModal` を閉じる（onComplete コールバックを呼び出す）
