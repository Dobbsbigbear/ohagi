# 実行計画 v2 — ユーザー管理 & いいね機能追加

## 変更影響分析

| 項目 | 内容 |
|------|------|
| 変更種別 | 新機能追加（外部サービス連携・認証・権限制御） |
| ユーザー影響 | あり（ログイン画面追加、UI表示制御変更） |
| アーキテクチャ変更 | あり（Firebase SDK追加、Zustand認証ストア追加） |
| データモデル変更 | あり（Firestore: users / likes コレクション） |
| API変更 | なし（フロントエンドのみ） |
| リスクレベル | 中（外部サービス依存・権限制御ミスのリスク） |

## コンポーネント依存関係

```
Firebase SDK（新規）
    └── useAuthStore（新規）
        ├── LoginPage（新規）
        ├── ProtectedRoute（新規）
        ├── BottomNav（変更）
        ├── TimelinePage（変更）
        └── RecordFormPage（変更）

LikeService（新規）
    └── LikeButton（新規）
        └── TimelinePage（変更）

UserService（新規）
    └── AdminUsersPage（新規）
        └── App.tsx（変更）
```

## ユニット構成（3ユニット）

| ユニット | 内容 | 依存 |
|---------|------|------|
| Unit 1: Firebase基盤 + 認証 | Firebase設定・useAuthStore・LoginPage・ProtectedRoute | なし（最初に実装必須） |
| Unit 2: 権限制御 + 管理画面 | BottomNav変更・ページ権限制御・AdminUsersPage | Unit 1 完了後 |
| Unit 3: いいね機能 | LikeButton・LikeService・TimelinePage変更 | Unit 1 完了後 |

## ワークフロー可視化

```
INCEPTION PHASE
  [x] Workspace Detection    — COMPLETED
  [x] Reverse Engineering    — SKIPPED（設計ドキュメントあり）
  [x] Requirements Analysis  — COMPLETED
  [ ] User Stories           — SKIPPED（要件が明確・既存ペルソナあり）
  [ ] Workflow Planning      — IN PROGRESS（本ドキュメント）
  [ ] Application Design     — EXECUTE（新コンポーネント定義が必要）
  [ ] Units Generation       — EXECUTE（3ユニット分解）

CONSTRUCTION PHASE（ユニットごとに繰り返し）
  Unit 1: Firebase基盤 + 認証
    [ ] Functional Design    — EXECUTE（useAuthStore・ログインフロー設計）
    [ ] NFR Requirements     — EXECUTE（セキュリティ・Firebase SDK選定）
    [ ] NFR Design           — EXECUTE（Firestoreセキュリティルール）
    [ ] Infrastructure Design — EXECUTE（Firebase設定・環境変数）
    [ ] Code Generation      — EXECUTE（常時）

  Unit 2: 権限制御 + 管理画面
    [ ] Functional Design    — EXECUTE（ロール別UIロジック設計）
    [ ] NFR Requirements     — EXECUTE（権限エラーハンドリング）
    [ ] NFR Design           — EXECUTE（ProtectedRouteパターン）
    [ ] Infrastructure Design — SKIP（Unit 1で設定済み）
    [ ] Code Generation      — EXECUTE（常時）

  Unit 3: いいね機能
    [ ] Functional Design    — EXECUTE（Firestore CRUD・セッション制御）
    [ ] NFR Requirements     — EXECUTE（楽観的UI更新・競合制御）
    [ ] NFR Design           — EXECUTE（Firestoreリアルタイム更新検討）
    [ ] Infrastructure Design — SKIP（Unit 1で設定済み）
    [ ] Code Generation      — EXECUTE（常時）

  [ ] Build and Test         — EXECUTE（常時）

OPERATIONS PHASE
  [ ] Operations             — PLACEHOLDER
```

## 実行ステージ数

| 区分 | 数 |
|------|---|
| 実行するステージ | 14 |
| スキップするステージ | 5（Reverse Engineering・User Stories・Unit2/3 Infrastructure Design） |

## 成功基準

- Firebase Auth でGoogle/Yahoo ログインが正常動作
- 閲覧者がログインなしでグラフ・タイムライン・写真を閲覧可能
- 投稿者が記録の追加・編集・削除のみ可能
- 管理者がユーザー管理可能
- いいねボタンが正常動作し、同一タブで1回制限が機能する
- 全既存テストが引き続きパス
