# ユニット × ストーリーマップ v2 — ユーザー管理 & いいね機能

## ストーリー → ユニット マッピング

| ユーザーストーリー | タイトル | Unit 1 | Unit 2 | Unit 3 |
|-----------------|---------|--------|--------|--------|
| **US-11** | ログイン・ログアウト | **主担当** | — | — |
| **US-12** | ロール別アクセス制御 | 基盤提供 | **主担当** | — |
| **US-13** | ユーザー管理（管理者） | 基盤提供 | **主担当** | — |
| **US-14** | いいね機能 | 基盤提供 | — | **主担当** |
| **US-05** (更新) | タイムライン（ロール制御 + いいね） | 基盤提供 | 一部担当 | 一部担当 |
| **US-07** (更新) | 記録追加（ロール制御） | 基盤提供 | 一部担当 | — |
| **US-08** (更新) | 記録編集・削除（ロール制御） | 基盤提供 | 一部担当 | — |

## ユニット別の受け入れ基準カバレッジ

### Unit 1: Firebase基盤 + 認証（US-11 主担当）

**カバーするシナリオ**:
- `acceptance/features/US-11_auth/login.feature` — 全シナリオ
  - ログインページの表示
  - 未認証時の `/record` へのリダイレクト
  - Google ログイン成功 → ホームへ遷移
  - 初回ログイン → ニックネーム設定モーダル表示
  - 2回目以降のログイン → モーダルスキップ
  - BottomNav 状態変化（ログイン後）
  - ログアウト → BottomNav にログインリンク表示
  - ゲスト（未ログイン）の閲覧ページアクセス

**影響する既存シナリオ**:
- `acceptance/features/shared/navigation.feature` — BottomNav ロール別表示（Unit 1 で基盤構築）
- `acceptance/features/US-05_timeline/timeline.feature` — ログイン状態の前提（Unit 1 で提供）

### Unit 2: 権限制御 + 管理画面（US-12, US-13 主担当）

**カバーするシナリオ**:
- `acceptance/features/US-12_roles/role-access.feature` — 全シナリオ
  - 閲覧者: グラフ・タイムライン・写真のアクセス可
  - 閲覧者: /record へのアクセス拒否（403）
  - 投稿者: /record へのアクセス可
  - 投稿者: /admin/users へのアクセス拒否（403）
  - 管理者: /admin/users へのアクセス可
  - 閲覧者: 編集・削除ボタン非表示
  - 投稿者: 編集・削除ボタン表示
  - 管理者: 全機能利用可

- `acceptance/features/US-13_admin/user-management.feature` — 全シナリオ
  - ユーザー一覧表示
  - ロール変更
  - ユーザー削除
  - 初回登録ユーザーの自動 admin 昇格

**更新する既存シナリオ**:
- `acceptance/features/shared/navigation.feature`
  - 未ログイン時: BottomNav に「ログイン」リンク、「記録を追加」非表示
  - 投稿者ログイン時: BottomNav に「記録を追加」ボタン、「ログアウト」リンク

- `acceptance/features/US-05_timeline/timeline.feature`
  - 閲覧者: 編集・削除ボタン非表示
  - 投稿者: 編集・削除ボタン表示

### Unit 3: いいね機能（US-14 主担当）

**カバーするシナリオ**:
- `acceptance/features/US-14_likes/timeline-likes.feature` — 全シナリオ
  - いいねボタン表示
  - いいね数インクリメント
  - 同一セッション内での二重いいね防止
  - Firestore へのデータ永続化
  - 閲覧者（未ログイン）のいいね操作可

**更新する既存シナリオ**:
- `acceptance/features/US-05_timeline/timeline.feature`
  - 各記録カードにいいねボタン表示
  - いいねボタンクリックでいいね数増加

## 完了条件サマリー

| ユニット | 必須テスト通過 | 受け入れテスト通過 |
|---------|-------------|-----------------|
| Unit 1 | AuthService, UserService, useAuthStore 単体テスト | US-11 全シナリオ（@smoke 含む） |
| Unit 2 | AdminUsersPage, BottomNav, TimelinePage 単体テスト | US-12, US-13 全シナリオ + navigation.feature 更新分 |
| Unit 3 | LikeService, LikeButton 単体テスト | US-14 全シナリオ + timeline.feature いいね分 |

## ジャーニー別カバレッジ

```
Journey 6: ログイン・認証
  US-11 ──► Unit 1（完全カバー）

Journey 7: ロール別アクセス
  US-12 ──► Unit 2（完全カバー）
  US-13 ──► Unit 2（完全カバー）
  US-05 (ロール制御部分) ──► Unit 2（部分カバー）
  US-07, US-08 (ロール制御部分) ──► Unit 2（部分カバー）

Journey 8: いいね機能
  US-14 ──► Unit 3（完全カバー）
  US-05 (いいね部分) ──► Unit 3（部分カバー）
```
