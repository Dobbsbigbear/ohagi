# Build and Test Summary — おはぎ成長記録アプリ

## プロジェクト情報
- **アプリ種別**: フロントエンド React SPA（IndexedDB + Firebase Firestore）
- **実装ユニット（v1）**: Unit 1（データ層）/ Unit 2（コアUI）/ Unit 3（可視化）
- **実装ユニット（v2）**: Unit 1（Firebase基盤+認証）/ Unit 2（権限制御+管理画面）/ Unit 3（いいね機能）
- **担当ストーリー**: US-01〜14 全件

---

## ビルド

| 項目 | 内容 |
|-----|------|
| ビルドツール | Vite 5 + TypeScript 5 |
| 成果物 | `client/dist/` |
| 実行コマンド | `cd client && npm run build` |
| 型チェック | `cd client && npx tsc --noEmit` |

---

## テスト戦略まとめ

| テスト種別 | ツール | 対象 | 実行コマンド |
|-----------|-------|------|------------|
| ユニットテスト | Vitest + @testing-library/react | 全コンポーネント・サービス・ストア | `npm run test:run` |
| プロパティベーステスト | fast-check | バリデーション・フィルター・境界値 | `npm run test:run`（同上） |
| 受け入れテスト（BDD） | @cucumber/cucumber + Playwright | エンドツーエンドのユーザーシナリオ | `npm run test:acceptance` |
| 統合テスト | Vitest（fake-indexeddb） | ユニット間連携（Store ↔ Service ↔ UI） | `npm run test:run`（同上） |
| パフォーマンステスト | N/A | 個人アプリのため対象外 | — |
| 契約テスト | N/A | バックエンドなしのため対象外 | — |
| セキュリティスキャン | npm audit | 依存パッケージの脆弱性 | `npm audit` |

---

## ユニットテスト 対象ファイル一覧

### Unit 1: データ層（7ファイル）
- `src/services/__tests__/RecordService.test.ts`
- `src/services/__tests__/PhotoService.test.ts`
- `src/services/__tests__/ProfileService.test.ts`
- `src/utils/__tests__/validators.test.ts`（PBT 含む）
- `src/utils/__tests__/dateUtils.test.ts`（PBT 含む）
- `src/stores/__tests__/useRecordStore.test.ts`
- `src/stores/__tests__/useUIStore.test.ts`

### Unit 2: コアUI（7ファイル）
- `src/components/layout/__tests__/BottomNav.test.tsx`
- `src/components/features/__tests__/WeightInput.test.tsx`（PBT 含む）
- `src/components/features/__tests__/PhotoPicker.test.tsx`
- `src/components/ui/__tests__/Toast.test.tsx`
- `src/components/ui/__tests__/ConfirmDialog.test.tsx`
- `src/pages/__tests__/RecordFormPage.test.tsx`
- `src/pages/__tests__/ProfilePage.test.tsx`

### Unit 3: 可視化（6ファイル）
- `src/components/features/__tests__/WeightChart.test.tsx`（PBT 含む）
- `src/components/features/__tests__/PhotoThumbnail.test.tsx`
- `src/components/features/__tests__/PhotoModal.test.tsx`
- `src/pages/__tests__/GraphPage.test.tsx`（PBT 含む）
- `src/pages/__tests__/TimelinePage.test.tsx`
- `src/pages/__tests__/PhotoGalleryPage.test.tsx`

### v2 追加ユニット（11ファイル）

**v2 Unit 1: Firebase基盤 + 認証（6ファイル）**
- `src/services/__tests__/AuthService.test.ts`
- `src/services/__tests__/UserService.test.ts`（Firestore Emulator）
- `src/stores/__tests__/useAuthStore.test.ts`
- `src/pages/__tests__/LoginPage.test.tsx`
- `src/components/layout/__tests__/ProtectedRoute.test.tsx`
- `src/components/features/__tests__/NicknameSetupModal.test.tsx`

**v2 Unit 2: 権限制御 + 管理画面（3ファイル更新）**
- `src/components/layout/__tests__/BottomNav.test.tsx`（更新）
- `src/pages/__tests__/TimelinePage.test.tsx`（更新）
- `src/pages/__tests__/AdminUsersPage.test.tsx`

**v2 Unit 3: いいね機能（2ファイル）**
- `src/services/__tests__/LikeService.test.ts`（Firestore Emulator）
- `src/components/features/__tests__/LikeButton.test.tsx`

**合計**: 31 テストファイル（v1: 20 + v2新規: 8 + v2更新: 3）

---

## 受け入れテスト シナリオ一覧

| フィーチャー | シナリオ数 | うち @smoke |
|-----------|-----------|-----------|
| navigation.feature | 1（Outline 3パターン） | 1 |
| weight-chart.feature | 7 | 3 |
| timeline.feature | 9 | 2 |
| photo-gallery.feature | 10 | 4 |
| **合計** | **27** | **10** |

---

## 実行手順（全テスト）

```bash
# 1. 依存パッケージインストール
cd client && npm install && npx playwright install chromium

# 2. 型チェック
npx tsc --noEmit

# 2.5 Firebase Emulator 起動（別ターミナル）
cd client && firebase emulators:start --only auth,firestore

# 3. ユニット・統合・PBT テスト（Emulator 起動後）
npm run test:run

# 4. プロダクションビルド
npm run build

# 5. 受け入れテスト（dev サーバー起動後）
npm run dev &          # 別プロセスで起動
npm run test:acceptance:smoke  # スモークテストで全体確認
npm run test:acceptance        # 全シナリオ実行

# 6. セキュリティスキャン
npm audit
```

---

## セキュリティ対応状況（Security Baseline Extension）

### v1（IndexedDB）
| チェック項目 | 状態 |
|-----------|------|
| XSS（dangerouslySetInnerHTML 不使用） | ✅ 対応済み |
| 外部 URL 不使用（Blob → ObjectURL のみ） | ✅ 対応済み |
| 依存パッケージ脆弱性 | `npm audit` で確認 |
| ストレージクォータ監視（80%警告） | ✅ PATTERN-03 実装済み |
| 写真サイズ制限（2MB） | ✅ PATTERN-05 実装済み |

### v2（Firebase）
| チェック項目 | 状態 |
|-----------|------|
| 認証（Google/Yahoo OAuth） | ✅ Firebase Auth 実装済み |
| ロールベースルート保護 | ✅ ProtectedRoute（SECURITY-08） |
| 管理者自己保護 | ✅ isSelf フラグ（SECURITY-09） |
| エラー時のユーザー通知 | ✅ showToast（SECURITY-15） |
| Firestore セキュリティルール | ✅ users（認証必須）/ likes（open・文書化済み例外） |
| 環境変数管理 | ✅ VITE_FIREBASE_* を .env.local に分離 |

---

## 生成ドキュメント

| ファイル | 内容 |
|---------|------|
| `build-instructions.md` | ビルド・依存パッケージ・トラブルシューティング |
| `unit-test-instructions.md` | Vitest 実行手順・対象ファイル一覧 |
| `integration-test-instructions.md` | ユニット間統合テスト説明 |
| `acceptance-test-instructions.md` | BDD 受け入れテスト（Cucumber + Playwright） |
| `build-and-test-summary.md` | 本ファイル |

---

## 全テスト合格の確認方法

```bash
# ユニットテスト: 全件 PASS
npm run test:run && echo "✅ Unit tests passed"

# 受け入れテスト: 全スモーク PASS
npm run test:acceptance:smoke && echo "✅ Acceptance smoke tests passed"

# ビルド成功
npm run build && echo "✅ Build succeeded"
```

すべて成功すれば Operations フェーズ（デプロイ計画）へ進む準備完了。
