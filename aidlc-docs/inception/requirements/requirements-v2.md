# 要件定義 v2 — ユーザー管理 & いいね機能追加

## 概要

| 項目 | 内容 |
|------|------|
| リクエスト種別 | 新機能追加（既存アプリへの拡張） |
| スコープ | 複数コンポーネント（認証・権限制御・いいね） |
| 複雑度 | 高（外部サービス連携・ロールベースアクセス制御） |
| プロジェクト種別 | Brownfield |

---

## 前提・制約

- 認証基盤: **Firebase Authentication**（Google OAuth + Yahoo OAuth）
- いいね保存先: **Firebase Firestore**
- 記録データ: **IndexedDB のまま変更なし**（同一デバイス・同一ブラウザでのみ閲覧）
- 閲覧者は同一デバイス・同一ブラウザからアクセスする想定

---

## ロール定義

| ロール | ログイン | 権限 |
|--------|--------|------|
| 閲覧者 | 不要 | グラフ・タイムライン・写真の閲覧、いいね |
| 投稿者 | 必要（Google/Yahoo） | 閲覧者の全権限 ＋ 記録の追加・編集・削除 |
| システム管理者 | 必要（Google/Yahoo） | 投稿者の全権限 ＋ ユーザー管理 |

---

## 機能要件

### FR-11: ログイン画面

- ログイン画面（`/login`）を追加
- Google ログインボタンと Yahoo ログインボタンを表示
- ログイン成功後、元のページ（またはホーム）へリダイレクト
- BottomNav に「ログイン」リンクを表示（未ログイン時）
- BottomNav に「ログアウト」リンクを表示（ログイン済み時）

### FR-12: ニックネーム設定

- Firebase Auth のユーザー情報（`displayName`）を初回ログイン時に設定
- アプリ内では OAuth のメールアドレスではなくニックネームを表示
- ProfilePage のプロフィール名はおはぎ（犬）の名前のまま変更しない

### FR-13: ロールベースアクセス制御

- 閲覧者（未ログイン）がホーム・記録フォームページへアクセスした場合、`/login` へリダイレクト
- 閲覧者は グラフ（`/graph`）・タイムライン（`/timeline`）・写真（`/photos`）へのアクセスは自由
- 記録の「編集」「削除」ボタンは投稿者・システム管理者のみ表示
- 記録フォームページ（`/record`）への遷移は投稿者・管理者のみ許可
- BottomNav の「記録追加」ボタンは投稿者・管理者のみ表示

### FR-14: ユーザー管理画面（管理者専用）

- 管理画面（`/admin/users`）を追加
- ユーザー一覧表示（ニックネーム・メール・ロール）
- ロール変更（閲覧者 ↔ 投稿者 ↔ 管理者）
- ユーザー削除
- 管理者以外がアクセスした場合は `403` 画面を表示

### FR-15: ロールの永続化

- ユーザーのロールは **Firestore の `users` コレクション**に保存
  - ドキュメント ID: Firebase Auth の `uid`
  - フィールド: `{ uid, nickname, role, email, createdAt }`
- 初回ログイン時にロール `'viewer'`（閲覧者）でドキュメント作成
- 最初に登録したユーザーをシステム管理者に自動昇格

### FR-16: いいね機能

- タイムライン（`/timeline`）の各記録カードに「いいね」ボタンといいね数を表示
- 未ログイン（閲覧者）でもいいね可能
- **同一タブセッション内（`sessionStorage`）で同一記録へのいいねは1回のみ**
  - タブを閉じて再度開いた場合は再度いいね可能
- いいね数は **Firestore の `likes` コレクション**に保存
  - ドキュメント ID: `record_{recordId}`（IndexedDB の id を使用）
  - フィールド: `{ recordId, count }`
- いいねボタン押下時：sessionStorage 確認 → 未いいねならば Firestore の count を +1 → sessionStorage に記録

---

## 非機能要件

### セキュリティ（Security Baseline 継続）
- NFR-S1: 投稿者・管理者操作はクライアントサイドでログイン状態を確認してからUI制御
- NFR-S2: Firebase Auth トークンは Firebase SDK が自動管理
- NFR-S3: Firestore セキュリティルールで `users` コレクションへの直接書き込みを制限
  - ロール変更は管理者のみ許可するルールを定義

### 操作性
- NFR-U1: ロールに応じてボタン・メニューを動的に表示/非表示
- NFR-U2: ログイン状態はアプリ全体で `useAuthStore`（Zustand）を通じて管理
- NFR-U3: ログイン処理中・ユーザーデータ取得中はローディング表示

### 保守性
- NFR-M1: 認証ロジックは `useAuthStore` に集約
- NFR-M2: ルート保護は `ProtectedRoute` コンポーネントで一元管理

---

## 新規 Firestore コレクション

### `users` コレクション
```
users/{uid}
  uid: string
  nickname: string
  email: string
  role: 'viewer' | 'poster' | 'admin'
  createdAt: ISO8601 string
```

### `likes` コレクション
```
likes/record_{recordId}
  recordId: number
  count: number
```

---

## 対象ストーリー

| ID | タイトル |
|----|---------|
| US-11 | Google/Yahoo でログインする |
| US-12 | ロールに応じて操作を制限する |
| US-13 | 管理者がユーザーを管理する |
| US-14 | タイムラインでいいねする |

---

## 変更対象ファイル（概算）

| 種別 | 内訳 |
|------|------|
| 新規ファイル | Firebase設定・useAuthStore・LoginPage・AdminUsersPage・LikeButton・ProtectedRoute |
| 変更ファイル | App.tsx・BottomNav・TimelinePage・RecordFormPage |
| 設定追加 | `firebase.json`・Firestore セキュリティルール |
