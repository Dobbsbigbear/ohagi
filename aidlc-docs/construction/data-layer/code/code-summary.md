# Unit 1: データ層 — コード生成サマリー

## 生成ファイル一覧

### プロジェクト構成 (Steps 1-6)

| ファイル | 説明 |
|---|---|
| `server/.gitkeep` | サーバーサイドディレクトリプレースホルダー |
| `client/package.json` | 依存関係定義（React 18 / Dexie.js / Zustand / Recharts / Vitest） |
| `client/vite.config.ts` | Vite + Vitest 設定（jsdom 環境、setup.ts 指定） |
| `client/tsconfig.json` | TypeScript 厳格設定（strict: true, bundler resolution） |
| `client/tailwind.config.ts` | Tailwind CSS v3 設定 |
| `client/postcss.config.ts` | PostCSS 設定 |
| `client/index.html` | SPA エントリポイント |

### 型定義・DB (Steps 7-8)

| ファイル | 説明 |
|---|---|
| `client/src/types/index.ts` | GrowthRecord / Photo / Profile / Period / ToastState / ConfirmDialogState / PaginatedResult / StorageStatus / ServiceError |
| `client/src/db/database.ts` | Dexie.js OhagiDatabase（records / photos / profile テーブル） |

### サービス層 (Steps 9-11)

| ファイル | 説明 |
|---|---|
| `client/src/services/RecordService.ts` | getAll / getById / getByPeriod / getPaginated / create / update / delete |
| `client/src/services/PhotoService.ts` | getByRecordId / getById / getAllPhotoIds / create / delete / deleteByRecordId / toObjectURL |
| `client/src/services/ProfileService.ts` | get / save（id=1 シングルトン、upsert） |

### ストア層 (Steps 12-14)

| ファイル | 説明 |
|---|---|
| `client/src/stores/useUIStore.ts` | toast / confirmDialog / activePhotoId 管理（3秒自動消滅） |
| `client/src/stores/useRecordStore.ts` | records / isLoading / period 管理（cascade 削除含む） |
| `client/src/stores/useProfileStore.ts` | profile 管理（save 後 success toast 表示） |

### ユーティリティ (Steps 15-18)

| ファイル | 説明 |
|---|---|
| `client/src/utils/imageCompressor.ts` | browser-image-compression ラッパー（maxSizeMB=2, WebWorker） |
| `client/src/utils/validators.ts` | validateWeight / validateProfile |
| `client/src/utils/dateUtils.ts` | formatDate / formatDateTime / filterByPeriod |
| `client/src/utils/storageMonitor.ts` | checkStorageQuota（80% 閾値警告） |

### テスト (Steps 19-26)

| ファイル | カバー範囲 |
|---|---|
| `client/src/test/setup.ts` | fake-indexeddb / URL モック グローバルセットアップ |
| `client/src/services/__tests__/RecordService.test.ts` | create / getAll / getPaginated / update / delete |
| `client/src/services/__tests__/PhotoService.test.ts` | create / getByRecordId / getAllPhotoIds / delete / toObjectURL |
| `client/src/services/__tests__/ProfileService.test.ts` | get / save / upsert |
| `client/src/utils/__tests__/validators.test.ts` | validateWeight（PBT: fc.float） / validateProfile（PBT: fc.string） |
| `client/src/utils/__tests__/dateUtils.test.ts` | formatDate / formatDateTime / filterByPeriod（PBT: fc.date） |
| `client/src/stores/__tests__/useRecordStore.test.ts` | fetchRecords / addRecord / updateRecord / deleteRecord（cascade） / selectors |
| `client/src/stores/__tests__/useUIStore.test.ts` | showToast（タイマー） / hideToast / showConfirm / openPhoto |

## 実装パターン

| パターン | 実装箇所 |
|---|---|
| PATTERN-01: オフセットページネーション | `RecordService.getPaginated` |
| PATTERN-02: ObjectURL 遅延生成 | `PhotoService.toObjectURL` |
| PATTERN-03: ストレージクォータ監視 | `storageMonitor.checkStorageQuota` |
| PATTERN-04: サービス層エラーラップ | 全サービスの try/catch → ServiceError |
| PATTERN-05: 入力バリデーションゲート | `validators.validateWeight` / `validateProfile` |
| PATTERN-06: Zustand セレクター購読 | `selectFilteredRecords` / `selectLatestRecord` |

## セキュリティ準拠

| ルール | 対応 |
|---|---|
| SECURITY-02 内部エラー隠蔽 | ServiceError で内部スタックトレースを非公開 |
| REL-04 try/catch/finally | 全非同期ストアアクションで isLoading を finally でリセット |
| 写真 cascade 削除 | deleteRecord が PhotoService.deleteByRecordId を先行実行 |

## テスト実行方法

```bash
cd client
npm install
npm run test:run
```
