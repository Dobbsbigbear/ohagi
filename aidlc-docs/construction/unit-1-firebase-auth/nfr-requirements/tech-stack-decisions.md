# Tech Stack Decisions — Unit 1: Firebase基盤 + 認証

## 新規追加パッケージ

| パッケージ | バージョン | 選定理由 |
|-----------|---------|---------|
| `firebase` | ^10.x (Modular SDK) | 公式 Firebase SDK。Tree-shaking 対応のモジュラー API。Auth + Firestore を1パッケージでカバー |

**インストールコマンド**:
```bash
cd client && npm install firebase
```

## 既存パッケージ（変更なし）

| パッケージ | 役割 | Unit 1 での利用 |
|-----------|------|--------------|
| `zustand` | 状態管理 | useAuthStore の実装 |
| `react-router-dom` | ルーティング | ProtectedRoute での Navigate |
| `typescript` | 型安全性 | UserRole, AppUser 型定義 |

## Firebase 設定決定

### SDK バージョン
- **Firebase SDK v10+（モジュラー API）** を使用
- ツリーシェイキングにより未使用機能はバンドルに含まれない

### Firebase サービス
| サービス | 用途 | Unit |
|---------|------|------|
| Firebase Authentication | Google/Yahoo OAuth | Unit 1 |
| Cloud Firestore | users/likes コレクション | Unit 1 & 3 |

### Firebase プラン
- **Spark（無料プラン）**: 家族アプリのアクセス量は無料枠に収まる
- Firestore 読み取り: 50,000 回/日 まで無料
- Authentication: 無制限（Google/Yahoo OAuth は無料）

## テスト技術スタック

| 目的 | ツール | 接続先 |
|------|-------|--------|
| 単体テスト（サービス・ストア） | Vitest | Firebase Auth Emulator (9099) + Firestore Emulator (8080) |
| コンポーネントテスト | Vitest + @testing-library/react | Firebase Auth Emulator |
| 受け入れテスト | Cucumber + Playwright | Firebase Auth Emulator |

**Emulator 起動コマンド**:
```bash
firebase emulators:start --only auth,firestore
```

**テスト環境切り替え方法**:
```bash
# 単体テスト実行（.env.test に VITE_USE_EMULATOR=true を設定）
VITE_USE_EMULATOR=true npx vitest run

# または package.json に追加
"test": "VITE_USE_EMULATOR=true vitest run"
```

## 環境変数管理

### ファイル構成
```
client/
├── .env.local          # 本番Firebase設定（git 除外）
├── .env.test           # テスト時の Emulator 設定（git 除外）
└── .env.local.example  # テンプレート（git コミット対象）
```

### `.env.local.example` の内容
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id

# Set to 'true' to use Firebase Emulator
VITE_USE_EMULATOR=false
```

## Firebase Emulator 設定（`firebase.json`）

```json
{
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "ui": { "enabled": true, "port": 4000 }
  }
}
```

## Firestore セキュリティルール（`firestore.rules`）

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == uid;
      allow update, delete: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // likes: いいね数のみ（PII なし）。閲覧者もいいね可能なため open write（文書化済み例外）
    match /likes/{docId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

## アーキテクチャ上の決定

| 決定事項 | 選択 | 理由 |
|---------|------|------|
| Firebase Auth のラッパー | AuthService（オブジェクト） | テスト時にモジュール単位でモック可能 |
| Firestore のラッパー | UserService（オブジェクト） | 同上 |
| 認証状態管理 | Zustand（useAuthStore） | 既存の recordStore と一貫したパターン |
| ルート保護 | ProtectedRoute コンポーネント | 宣言的で再利用可能 |
| Emulator 接続 | 環境変数 `VITE_USE_EMULATOR` で分岐 | 本番コードと同一バイナリでテスト可能 |
