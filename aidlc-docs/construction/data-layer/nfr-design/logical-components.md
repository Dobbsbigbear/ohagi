# 論理コンポーネント設計 — Unit 1: データ層

---

## 論理コンポーネント一覧

```
Unit 1: データ層
├── [LC-01] OhagiDatabase         — IndexedDB シングルトン
├── [LC-02] RecordService         — 記録 CRUD + ページネーション
├── [LC-03] PhotoService          — 写真 CRUD + ObjectURL 管理
├── [LC-04] ProfileService        — プロファイル Upsert
├── [LC-05] useRecordStore        — 記録状態 + 派生セレクター
├── [LC-06] useProfileStore       — プロファイル状態
├── [LC-07] useUIStore            — UI 横断状態（Toast/Dialog/Modal）
├── [LC-08] imageCompressor       — 写真圧縮（Web Worker）
├── [LC-09] validators            — 入力バリデーション（純粋関数）
├── [LC-10] dateUtils             — 日付操作・期間フィルター（純粋関数）
└── [LC-11] storageMonitor        — ストレージクォータ監視
```

---

## LC-01: OhagiDatabase

### 種別
シングルトン（アプリ全体で1インスタンス）

### 責務
- Dexie.js を継承した IndexedDB 接続クラス
- テーブル定義とスキーマバージョン管理
- アプリ起動時に自動的に DB を開く

### インターフェース

```typescript
class OhagiDatabase extends Dexie {
  records!: Table<GrowthRecord, number>;
  photos!:  Table<Photo, number>;
  profile!: Table<Profile, number>;

  constructor() {
    super('OhagiDB');
    this.version(1).stores({
      records: '++id, date, createdAt',
      photos:  '++id, recordId',
      profile: 'id',
    });
  }
}

export const db = new OhagiDatabase();  // シングルトンインスタンス
```

### NFR 対応
- **STOR-01**: DB 接続失敗時に ServiceError をスロー → AppLayout で表示
- **MAINT-02**: バージョン番号を定数管理（`DB_VERSION = 1`）

---

## LC-02: RecordService

### 種別
ステートレスサービス（インスタンスなし、関数エクスポート）

### 責務
- GrowthRecord の CRUD 操作
- ページネーション対応クエリ
- 期間絞り込みクエリ

### インターフェース

```typescript
const RecordService = {
  getAll(): Promise<GrowthRecord[]>,
  getById(id: number): Promise<GrowthRecord | undefined>,
  getByPeriod(period: Period): Promise<GrowthRecord[]>,
  getPaginated(page: number, pageSize?: number): Promise<PaginatedResult<GrowthRecord>>,
  create(data: NewRecord): Promise<number>,
  update(id: number, data: Partial<UpdateRecord>): Promise<void>,
  delete(id: number): Promise<void>,
};

// 型定義
type Period = 'all' | '6m' | '3m' | '1m';
type NewRecord = Omit<GrowthRecord, 'id'>;
type UpdateRecord = Omit<GrowthRecord, 'id' | 'createdAt'>;
type PaginatedResult<T> = { records: T[]; total: number };
```

### NFR 対応
- **PERF-01**: `getPaginated` は Dexie.js の `offset/limit` でインデックスクエリ
- **PERF-02**: `getByPeriod` は `where('date').between()` でインデックスクエリ
- **REL-01**: 全メソッドに try/catch で ServiceError に変換
- **PATTERN-04**: エラーラッピングパターン適用

---

## LC-03: PhotoService

### 種別
ステートレスサービス

### 責務
- Photo の CRUD 操作
- RecordId による一括削除（連鎖削除）
- ObjectURL の生成（Blob 変換）

### インターフェース

```typescript
const PhotoService = {
  getByRecordId(recordId: number): Promise<Photo[]>,
  getById(id: number): Promise<Photo | undefined>,
  getAllPhotoIds(): Promise<Array<{ id: number; recordId: number }>>,
  create(recordId: number, data: ArrayBuffer, mimeType: string): Promise<number>,
  delete(id: number): Promise<void>,
  deleteByRecordId(recordId: number): Promise<number>,  // 削除件数を返す
  toObjectURL(photo: Pick<Photo, 'data' | 'mimeType'>): string,
};
```

### NFR 対応
- **MEM-01**: `toObjectURL` は URL を生成するだけ。revoke は呼び出し元の責務
- **PERF-03**: `getAllPhotoIds` は `data` フィールドを除いた軽量クエリ（ArrayBuffer は取得しない）
- **PATTERN-02**: ObjectURL 遅延ロードパターンのサポート

#### getAllPhotoIds の軽量クエリ実装

```typescript
// data(ArrayBuffer) を除いてメタデータのみ取得 → メモリ節約
getAllPhotoIds(): Promise<Array<{ id: number; recordId: number }>> {
  return db.photos.toCollection().primaryKeys().then(keys =>
    db.photos.where('id').anyOf(keys).toArray(photos =>
      photos.map(({ id, recordId }) => ({ id, recordId }))
    )
  );
}
// または Dexie の mapToClass / 射影を活用
```

---

## LC-04: ProfileService

### 種別
ステートレスサービス

### 責務
- Profile の取得（常に id: 1 のシングルトン）
- Profile の Upsert（`db.profile.put`）

### インターフェース

```typescript
const ProfileService = {
  get(): Promise<Profile | undefined>,
  save(data: Omit<Profile, 'id' | 'updatedAt'>): Promise<void>,
};
```

---

## LC-05: useRecordStore

### 種別
Zustand グローバルストア（シングルトン）

### 責務
- GrowthRecord の配列状態を保持
- 非同期 CRUD アクションの実行と isLoading 管理
- 期間フィルター（period）の状態管理

### 状態スキーマ

```typescript
interface RecordState {
  // State
  records: GrowthRecord[];
  isLoading: boolean;
  period: Period;
  // Selectors（セレクター関数として提供）
  // Actions
  fetchRecords(): Promise<void>;
  addRecord(data: NewRecord): Promise<void>;
  updateRecord(id: number, data: Partial<UpdateRecord>): Promise<void>;
  deleteRecord(id: number): Promise<void>;
  setPeriod(period: Period): void;
}
```

### NFR 対応
- **REL-04**: 全非同期アクションは `finally { set({ isLoading: false }) }` パターン
- **PATTERN-06**: セレクター単位でのサブスクリプションを推奨

---

## LC-06: useProfileStore

### 種別
Zustand グローバルストア（シングルトン）

### 状態スキーマ

```typescript
interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  fetchProfile(): Promise<void>;
  saveProfile(data: Omit<Profile, 'id' | 'updatedAt'>): Promise<void>;
}
```

---

## LC-07: useUIStore

### 種別
Zustand グローバルストア（シングルトン）

### 責務
- アプリ横断の UI 状態管理（Toast / ConfirmDialog / PhotoModal）
- ビジネスロジックや永続化とは独立した純粋な UI 状態

### 状態スキーマ

```typescript
interface UIState {
  toast: ToastState | null;
  confirmDialog: ConfirmDialogState | null;
  activePhotoId: number | null;
  showToast(message: string, type: ToastType): void;
  hideToast(): void;
  showConfirm(message: string, onConfirm: () => void): void;
  closeConfirm(): void;
  openPhoto(photoId: number): void;
  closePhoto(): void;
}
```

### NFR 対応
- トースト自動消去は `setTimeout` で 3,000ms 後に `set({ toast: null })`
- 新しいトーストが来たら前のタイマーをキャンセルして上書き（`clearTimeout` + 再セット）

---

## LC-08: imageCompressor

### 種別
ユーティリティ関数（Web Worker を内部利用）

### 責務
- browser-image-compression ライブラリのラッパー
- `maxSizeMB: 2`・`useWebWorker: true` を固定設定として提供

### インターフェース

```typescript
async function compressImage(file: File): Promise<File>
// 成功: 圧縮済み File（sizeBytes ≤ 2MB）
// 失敗: CompressionError をスロー
```

### Web Worker フロー

```
メインスレッド
  └── compressImage(file) 呼び出し
        ↓
      browser-image-compression が Web Worker を生成
        ↓ (非同期)
      Web Worker: 画像圧縮処理（メインスレッドをブロックしない）
        ↓
      圧縮済み File を返却
        ↓
メインスレッド
  └── PhotoPicker がプレビュー表示 → RecordFormPage が保存
```

---

## LC-09: validators

### 種別
純粋関数モジュール（副作用なし）

### インターフェース

```typescript
function validateWeight(value: unknown): string | null;
function validateProfile(data: { name: string; birthDate?: string }): Record<string, string>;
```

### テスト方針（PATTERN-05 準拠）
- fast-check の `fc.float`・`fc.string` で境界値を網羅
- 副作用なし → テストが容易

---

## LC-10: dateUtils

### 種別
純粋関数モジュール（副作用なし・現在時刻は引数で受け取る）

### インターフェース

```typescript
function formatDate(dateStr: string): string;
function formatDateTime(isoStr: string): string;
function filterByPeriod(
  records: GrowthRecord[],
  period: Period,
  today?: Date  // テスト用・省略時は new Date()
): GrowthRecord[];
```

### NFR 対応
- **MAINT-04**: `today` を引数で受け取ることで純粋関数化 → fast-check でのテストが容易
- **PATTERN-06**: 派生状態はコンポーネント内のセレクター関数として使用

---

## LC-11: storageMonitor

### 種別
非同期ユーティリティ関数

### 責務
- `navigator.storage.estimate()` でストレージ使用量を取得
- 80% 超で警告フラグを立てる

### インターフェース

```typescript
interface StorageStatus {
  available: boolean;
  usageBytes?: number;
  quotaBytes?: number;
  usageRatio?: number;
  isWarning: boolean;
}

async function checkStorageQuota(): Promise<StorageStatus>;
```

### 呼び出しタイミング
- アプリ起動時（`AppLayout` の `useEffect`）に 1 回実行
- 頻繁な呼び出しは不要（クォータは急激に変化しないため）

---

## コンポーネント依存関係図

```
[LC-01: OhagiDatabase]
    ↑ uses
[LC-02: RecordService] ←→ [LC-03: PhotoService]  (連鎖削除で協調)
[LC-04: ProfileService]

    ↑ calls
[LC-05: useRecordStore]  → uses LC-02, LC-03
[LC-06: useProfileStore] → uses LC-04
[LC-07: useUIStore]      → 独立（DB/Service を使用しない）

[LC-08: imageCompressor] → browser-image-compression（外部）
[LC-09: validators]      → 独立（外部依存なし）
[LC-10: dateUtils]       → 独立（外部依存なし）
[LC-11: storageMonitor]  → navigator.storage（ブラウザ API）
```
