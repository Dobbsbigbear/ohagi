# NFR Requirements — Unit 1: Firebase基盤 + 認証

## パフォーマンス要件

| 項目 | 要件 | 根拠 |
|------|------|------|
| 認証状態初期化 | `onAuthStateChanged` の初回解決 < 2秒（通常ネットワーク時） | ProtectedRoute スピナー表示時間の許容上限 |
| UserService.getUser | Firestore 読み取りレイテンシ < 1秒 | ログイン後の画面遷移の体感速度 |
| OAuth ポップアップ | Firebase / Google / Yahoo のインフラ依存（SLA: Firebase 99.95%） | アプリ側での制御範囲外 |

## 可用性要件

| 項目 | 要件 |
|------|------|
| Firebase SLA | Google Firebase: 99.95% 可用性（SLA に準拠） |
| オフライン対応 | 不要（認証機能はオンライン専用） |
| Firebase Emulator | ローカル開発・テスト時に Emulator を使用（本番 Firebase を汚染しない） |

## セキュリティ要件（Security Baseline 評価）

### 各ルールの適用評価

| ルールID | タイトル | 評価 | 対応 |
|---------|---------|------|------|
| SECURITY-01 | 保存データ・転送データの暗号化 | **Compliant** | Firebase が AES-256（保存時）・TLS 1.2+（転送時）を自動適用 |
| SECURITY-02 | ネットワーク仲介器のアクセスログ | **N/A** | カスタムロードバランサー・API ゲートウェイなし |
| SECURITY-03 | アプリケーションレベルのロギング | **Partial** | auth エラーは console.error。本番ログ基盤は家族アプリスコープ外 |
| SECURITY-04 | HTTP セキュリティヘッダー | **N/A（現段階）** | デプロイ先（Firebase Hosting 等）で設定予定。開発段階では対象外 |
| SECURITY-05 | 入力バリデーション | **Compliant** | BR-01 でニックネームバリデーション定義（正規表現＋長さ制限） |
| SECURITY-06 | 最小権限アクセスポリシー | **Compliant** | Firestore セキュリティルールで users/likes のアクセスを最小権限で定義 |
| SECURITY-07 | ネットワーク設定の制限 | **N/A** | Firebase が管理。カスタムネットワーク設定なし |
| SECURITY-08 | アプリケーションレベルのアクセス制御 | **Compliant** | Firestore ルール（サーバー側） ＋ ProtectedRoute（UI側）の2層防御 |
| SECURITY-09 | セキュリティハードニング | **Compliant** | 環境変数で認証情報管理、BR-04でジェネリックエラーメッセージ定義 |
| SECURITY-10 | ソフトウェアサプライチェーン | **Compliant** | package-lock.json をコミット、Firebase SDK は公式 npm レジストリ |
| SECURITY-11 | セキュアデザイン原則 | **Compliant** | 認証ロジックを AuthService/useAuthStore に集約。ProtectedRoute で一元化 |
| SECURITY-12 | 認証・クレデンシャル管理 | **Compliant** | Firebase OAuth（パスワードなし）、env vars で Firebase 設定値管理、.env.local は非コミット |
| SECURITY-13 | ソフトウェア・データ整合性 | **Compliant** | npm lock file あり。外部 CDN スクリプトなし（Vite でバンドル） |
| SECURITY-14 | アラートとモニタリング | **N/A** | 家族アプリの MVP スコープ外。Firebase Console で基本的な監視は可能 |
| SECURITY-15 | 例外処理とフェイルセーフ | **Compliant** | BR-04 で OAuth エラーハンドリング定義。環境変数 Fail Fast で早期検出。グローバルエラーハンドラーは Code Generation で実装 |

### セキュリティ特記事項

**likes コレクションのオープンライト（文書化された例外）**:
```
match /likes/{docId} {
  allow read: if true;
  allow write: if true;  // 閲覧者もいいね可能な仕様のため意図的
}
```
いいね数のカウントのみを保持し、PII は含まれないため受容可能なリスク。

## テスト要件

| テスト種別 | Firebase 接続 | 実行環境 |
|-----------|-------------|---------|
| Vitest 単体テスト | **Firebase Emulator**（localhost:9099/8080） | `VITE_USE_EMULATOR=true` 環境変数で切り替え |
| Cucumber 受け入れテスト | Firebase Emulator | 既存設定（`VITE_USE_EMULATOR=true`） |
| 本番アプリ | 本番 Firebase | `.env.local`（非コミット） |

**Emulator 起動条件**: テスト実行前に `firebase emulators:start --only auth,firestore` を実行。

## 環境変数要件

### 必須環境変数（Fail Fast）

| 変数名 | 説明 |
|--------|------|
| `VITE_FIREBASE_API_KEY` | Firebase API キー |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth ドメイン |
| `VITE_FIREBASE_PROJECT_ID` | Firebase プロジェクト ID |
| `VITE_FIREBASE_APP_ID` | Firebase アプリ ID |

**オプション変数**:
| 変数名 | デフォルト | 説明 |
|--------|--------|------|
| `VITE_FIREBASE_STORAGE_BUCKET` | 空 | Storage 使用時のみ |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | 空 | FCM 使用時のみ |
| `VITE_USE_EMULATOR` | `false` | `true` の場合 Emulator に接続 |

**Fail Fast 実装**:
```typescript
// src/lib/firebase.ts で起動時チェック
const required = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const

for (const key of required) {
  if (!import.meta.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
}
```

## 保守性要件

| 要件 | 実装方法 |
|------|---------|
| 認証ロジックの集約 | useAuthStore のみが Firebase Auth を直接参照 |
| 型安全性 | TypeScript 厳格モード、UserRole 共用体型で文字列リテラル誤りを防止 |
| テスト容易性 | Firebase Emulator 使用でモックなしの統合テスト |
