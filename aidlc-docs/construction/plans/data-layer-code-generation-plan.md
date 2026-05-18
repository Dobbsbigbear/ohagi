# Code Generation Plan — Unit 1: データ層

## ユニット情報
- **ユニット名**: データ層 (data-layer)
- **コードベースタイプ**: Greenfield / React SPA
- **コード配置**: `client/` ディレクトリ（サーバー/クライアント分離方針）
- **ワークスペースルート**: `/Users/ooyama_te/claude/aidlc-tutorial/`
- **担当ストーリー**: US-02, US-03, US-07, US-08, US-09, US-10

## 参照アーティファクト
- `aidlc-docs/construction/data-layer/functional-design/domain-entities.md`
- `aidlc-docs/construction/data-layer/functional-design/business-rules.md`
- `aidlc-docs/construction/data-layer/functional-design/business-logic-model.md`
- `aidlc-docs/construction/data-layer/functional-design/frontend-components.md`
- `aidlc-docs/construction/data-layer/nfr-design/nfr-design-patterns.md`
- `aidlc-docs/construction/data-layer/nfr-design/logical-components.md`

---

## 生成ファイル一覧

### アプリケーションコード（`client/`）
| ステップ | ファイル | 説明 |
|---------|---------|------|
| Step 1 | `server/.gitkeep` | サーバーサイドプレースホルダー |
| Step 2 | `client/package.json` | 依存関係定義 |
| Step 3 | `client/vite.config.ts` | Vite + Vitest 設定 |
| Step 4 | `client/tsconfig.json` / `client/tsconfig.node.json` | TypeScript 設定 |
| Step 5 | `client/tailwind.config.ts` / `client/postcss.config.ts` | Tailwind CSS 設定 |
| Step 6 | `client/index.html` | HTML エントリーポイント |
| Step 7 | `client/src/types/index.ts` | GrowthRecord / Photo / Profile 型定義 |
| Step 8 | `client/src/db/database.ts` | OhagiDatabase (Dexie.js) |
| Step 9 | `client/src/services/RecordService.ts` | 記録 CRUD サービス |
| Step 10 | `client/src/services/PhotoService.ts` | 写真 CRUD サービス |
| Step 11 | `client/src/services/ProfileService.ts` | プロファイルサービス |
| Step 12 | `client/src/stores/useRecordStore.ts` | 記録 Zustand ストア |
| Step 13 | `client/src/stores/useProfileStore.ts` | プロファイル Zustand ストア |
| Step 14 | `client/src/stores/useUIStore.ts` | UI 横断 Zustand ストア |
| Step 15 | `client/src/utils/imageCompressor.ts` | 写真圧縮ユーティリティ |
| Step 16 | `client/src/utils/validators.ts` | 入力バリデーション |
| Step 17 | `client/src/utils/dateUtils.ts` | 日付操作・期間フィルター |
| Step 18 | `client/src/utils/storageMonitor.ts` | ストレージクォータ監視 |
| Step 19 | `client/src/test/setup.ts` | Vitest テストセットアップ |

### テストコード（`client/src/`）
| ステップ | ファイル | テスト内容 |
|---------|---------|----------|
| Step 20 | `client/src/services/__tests__/RecordService.test.ts` | CRUD + ページネーション |
| Step 21 | `client/src/services/__tests__/PhotoService.test.ts` | CRUD + ObjectURL管理 |
| Step 22 | `client/src/services/__tests__/ProfileService.test.ts` | get/save |
| Step 23 | `client/src/utils/__tests__/validators.test.ts` | バリデーション + PBT |
| Step 24 | `client/src/utils/__tests__/dateUtils.test.ts` | 日付フォーマット + フィルター PBT |
| Step 25 | `client/src/stores/__tests__/useRecordStore.test.ts` | ストアアクション |
| Step 26 | `client/src/stores/__tests__/useUIStore.test.ts` | Toast / Dialog / Modal |

### ドキュメント（`aidlc-docs/`）
| ステップ | ファイル | 説明 |
|---------|---------|------|
| Step 27 | `aidlc-docs/construction/data-layer/code/code-summary.md` | 生成コードのサマリー |

---

## 実行ステップ（チェックリスト）

### Part 1: プロジェクト構造セットアップ
- [x] **Step 1**: `server/.gitkeep` — サーバーサイドプレースホルダー
- [x] **Step 2**: `client/package.json` — 全依存関係定義
- [x] **Step 3**: `client/vite.config.ts` — Vite + Vitest (jsdom) 設定
- [x] **Step 4**: `client/tsconfig.json` + `client/tsconfig.node.json`
- [x] **Step 5**: `client/tailwind.config.ts` + `client/postcss.config.ts`
- [x] **Step 6**: `client/index.html`

### Part 2: 型・データベース定義
- [x] **Step 7**: `client/src/types/index.ts` — 全型定義・ServiceError クラス
- [x] **Step 8**: `client/src/db/database.ts` — OhagiDatabase (LC-01)

### Part 3: サービス層実装
- [x] **Step 9**: `client/src/services/RecordService.ts` — getAll/getById/getByPeriod/getPaginated/create/update/delete (LC-02)
- [x] **Step 10**: `client/src/services/PhotoService.ts` — CRUD/deleteByRecordId/getAllPhotoIds/toObjectURL (LC-03)
- [x] **Step 11**: `client/src/services/ProfileService.ts` — get/save Upsert (LC-04)

### Part 4: ストア実装
- [x] **Step 12**: `client/src/stores/useRecordStore.ts` — Zustand + PATTERN-04/06 (LC-05)
- [x] **Step 13**: `client/src/stores/useProfileStore.ts` — Zustand (LC-06)
- [x] **Step 14**: `client/src/stores/useUIStore.ts` — Toast/Confirm/Photo (LC-07)

### Part 5: ユーティリティ実装
- [x] **Step 15**: `client/src/utils/imageCompressor.ts` — PATTERN-02 対応 (LC-08)
- [x] **Step 16**: `client/src/utils/validators.ts` — validateWeight/validateProfile (LC-09)
- [x] **Step 17**: `client/src/utils/dateUtils.ts` — filterByPeriod/formatDate/formatDateTime (LC-10)
- [x] **Step 18**: `client/src/utils/storageMonitor.ts` — PATTERN-03 (LC-11)

### Part 6: テストセットアップ
- [x] **Step 19**: `client/src/test/setup.ts` — fake-indexeddb 設定

### Part 7: サービス層テスト
- [x] **Step 20**: `RecordService.test.ts` — CRUD + `getPaginated` + fake-indexeddb
- [x] **Step 21**: `PhotoService.test.ts` — CRUD + `deleteByRecordId` + toObjectURL
- [x] **Step 22**: `ProfileService.test.ts` — get/save

### Part 8: ユーティリティテスト（fast-check PBT）
- [x] **Step 23**: `validators.test.ts` — 通常テスト + PBT (fc.float, fc.string)
- [x] **Step 24**: `dateUtils.test.ts` — フォーマット + filterByPeriod PBT

### Part 9: ストアテスト
- [x] **Step 25**: `useRecordStore.test.ts` — fetchRecords/addRecord/deleteRecord
- [x] **Step 26**: `useUIStore.test.ts` — showToast/showConfirm/openPhoto

### Part 10: ドキュメント
- [x] **Step 27**: `code-summary.md`

---

## ストーリートレーサビリティ

| ストーリー | 実装ステップ |
|----------|-----------|
| US-02 (体重を記録する) | Step 9 (RecordService.create), Step 12 (addRecord) |
| US-03 (写真を添付する) | Step 10 (PhotoService.create), Step 15 (imageCompressor) |
| US-07 (記録を編集する) | Step 9 (RecordService.update), Step 12 (updateRecord) |
| US-08 (記録を削除する) | Step 9 (RecordService.delete), Step 10 (deleteByRecordId), Step 12 (deleteRecord) |
| US-09 (写真を削除する) | Step 10 (PhotoService.delete) |
| US-10 (プロファイルを編集する) | Step 11 (ProfileService.save), Step 13 (saveProfile) |
