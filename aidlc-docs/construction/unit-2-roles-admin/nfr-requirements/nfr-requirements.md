# NFR Requirements — Unit 2: 権限制御 + 管理画面

## パフォーマンス要件

| 項目 | 要件 |
|------|------|
| BottomNav 再レンダリング | Zustand セレクター使用による最小化 |
| AdminUsersPage 初期ロード | `getAllUsers()` < 2秒（家族アプリの規模: 10名以下） |
| ロール変更 UX | 楽観的ローカル更新（Firestore レスポンス後にUIが変わるのではなく、即座に更新） |

## セキュリティ要件（Security Baseline 継続評価）

| ルールID | 評価 | 対応 |
|---------|------|------|
| SECURITY-01 | **N/A** | Unit 2 は新規データストアなし |
| SECURITY-02 | **N/A** | カスタムネットワーク仲介器なし |
| SECURITY-03 | **Partial** | Unit 1 と同様（console.error） |
| SECURITY-04 | **N/A** | デプロイ段階で対応 |
| SECURITY-05 | **Compliant** | ロール変更時のバリデーション（3値の型制約） |
| SECURITY-06 | **Compliant** | Unit 1 の Firestore ルールで管理者権限を制限済み |
| SECURITY-07 | **N/A** | Firebase が管理 |
| SECURITY-08 | **Compliant** | ProtectedRoute（Unit 1）で /admin/users を admin 限定保護 |
| SECURITY-09 | **Compliant** | UI 上の自己保護制約（BR-U2-04/05）でデータ整合性を維持 |
| SECURITY-10 | **Compliant** | 新規パッケージ追加なし |
| SECURITY-11 | **Compliant** | ロール制御ロジックを useAuthStore に集約（Unit 1 継続） |
| SECURITY-12 | **N/A** | 認証は Unit 1 で対応済み |
| SECURITY-13 | **Compliant** | 新規外部依存なし |
| SECURITY-14 | **N/A** | 家族アプリスコープ外 |
| SECURITY-15 | **Compliant** | ロール変更・削除のエラーをトーストで通知（ユーザーフレンドリー） |

## 保守性要件

| 要件 | 実装方法 |
|------|---------|
| ロール判定の一元化 | `isPoster` フラグを各コンポーネントで同じパターンで計算 |
| ロール表示名の一元化 | `ROLE_LABELS` 定数を共有 |
| 既存テストへの影響 | BottomNav.test.tsx、TimelinePage.test.tsx を useAuthStore モックで更新 |

## テスト要件

| テスト種別 | 方針 |
|-----------|------|
| AdminUsersPage | `UserService` を vi.mock、`useAuthStore` を vi.mock |
| BottomNav | `useAuthStore` を vi.mock でロール別表示を検証 |
| TimelinePage | `useAuthStore` を vi.mock で編集・削除ボタン表示を検証 |
