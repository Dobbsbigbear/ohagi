# ビルド手順 — おはぎ成長記録アプリ

## 前提条件

| 項目 | バージョン |
|-----|-----------|
| Node.js | 20.x 以上 (LTS) |
| npm | 10.x 以上 |
| OS | macOS / Linux / Windows (WSL2 推奨) |
| メモリ | 4GB 以上推奨 |

## 1. 依存パッケージのインストール

```bash
cd client
npm install
```

**Playwright ブラウザバイナリ（受け入れテスト用）も同時にインストール:**

```bash
cd client
npx playwright install chromium
```

## 2. TypeScript 型チェック

```bash
cd client
npx tsc --noEmit
```

**期待する出力**: エラーなし（0 件）

## 3. プロダクションビルド

```bash
cd client
npm run build
```

**期待する出力**:
```
✓ built in X.XXs
dist/index.html                  X kB
dist/assets/index-XXXX.css      X kB │ gzip: X kB
dist/assets/index-XXXX.js     XXX kB │ gzip: XX kB
```

**成果物**: `client/dist/` ディレクトリ

## 4. ビルド成果物の動作確認（オプション）

```bash
cd client
npm run preview
# http://localhost:4173 でアクセス確認
```

## 5. Firebase Emulator の起動（テスト用）

Unit 1〜3 の Firebase 関連テスト（UserService・LikeService）を実行するには Emulator が必要：

```bash
cd client
firebase emulators:start --only auth,firestore
# Auth: localhost:9099 / Firestore: localhost:8080 / UI: localhost:4000
```

別ターミナルでテストを実行：

```bash
npm run test:run
```

## トラブルシューティング

### npm install が失敗する場合

```bash
# キャッシュクリアして再実行
npm cache clean --force
npm install
```

### TypeScript エラーが発生する場合

```bash
# 型定義の再インストール
npm install --save-dev @types/react @types/react-dom
```

### Firebase 環境変数エラー（Missing required environment variable）

`.env.local` に全 `VITE_FIREBASE_*` 変数が設定されているか確認。テスト時は `.env.test` が自動ロードされるため設定不要。

### Firebase Emulator に接続できない

`firebase emulators:start` が起動中か確認。`VITE_USE_EMULATOR=true` がセットされている場合のみ接続する。

### Vite ビルドが失敗する場合

```bash
# node_modules を削除して再インストール
rm -rf node_modules
npm install
npm run build
```
