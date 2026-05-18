# サービス層定義

## データモデル

```typescript
// IndexedDB スキーマ（Dexie.js）

interface GrowthRecord {
  id?: number;           // auto-increment PK
  date: Date;            // 記録日時
  weightKg: number;      // 体重（kg）
  notes?: string;        // メモ（任意、最大200文字）
  createdAt: Date;
  updatedAt: Date;
}

interface Photo {
  id?: number;           // auto-increment PK
  recordId: number;      // FK → GrowthRecord.id
  data: ArrayBuffer;     // 圧縮済み画像バイナリ
  mimeType: string;      // 'image/jpeg' | 'image/png' | 'image/webp'
  sizeBytes: number;     // 圧縮後サイズ
  createdAt: Date;
}

interface Profile {
  id?: number;           // 常に id=1 の単一レコード
  name: string;          // おはぎの名前
  birthDate?: Date;      // 生年月日
  updatedAt: Date;
}

type PeriodFilter = '1m' | '3m' | '6m' | 'all';
```

---

## db.ts — Dexie データベース定義

**責務**: IndexedDB のスキーマ定義・バージョン管理・接続管理を行うシングルトン

```typescript
class OhagiDatabase extends Dexie {
  records: Table<GrowthRecord>;
  photos: Table<Photo>;
  profile: Table<Profile>;

  constructor() {
    super('ohagi-db');
    this.version(1).stores({
      records: '++id, date',        // date でインデックス
      photos:  '++id, recordId',    // recordId でインデックス
      profile: '++id',
    });
  }
}

export const db = new OhagiDatabase();
```

---

## RecordService

**責務**: 成長記録（体重・メモ・日付）の CRUD 操作を提供する

| メソッド | 説明 |
|---------|------|
| `getAll(): Promise<GrowthRecord[]>` | 全記録を日付降順で取得 |
| `getById(id: number): Promise<GrowthRecord \| undefined>` | IDで単一記録取得 |
| `getByPeriod(period: PeriodFilter): Promise<GrowthRecord[]>` | 期間フィルターで取得 |
| `create(data): Promise<number>` | 新規記録作成、採番されたIDを返す |
| `update(id, data): Promise<void>` | 既存記録を更新 |
| `delete(id: number): Promise<void>` | 記録と紐付く写真をすべて削除 |

---

## PhotoService

**責務**: 写真バイナリデータの CRUD 操作・ObjectURL 変換を提供する

| メソッド | 説明 |
|---------|------|
| `getByRecordId(recordId: number): Promise<Photo[]>` | 記録に紐付く写真一覧取得 |
| `getById(id: number): Promise<Photo \| undefined>` | IDで単一写真取得 |
| `getAllPhotoIds(): Promise<{id: number, recordId: number}[]>` | 全写真のIDと recordId 一覧 |
| `create(recordId, data, mimeType): Promise<number>` | 写真を保存、IDを返す |
| `delete(id: number): Promise<void>` | 単一写真を削除 |
| `deleteByRecordId(recordId: number): Promise<void>` | 記録に紐付く写真を全削除 |
| `toObjectURL(photo: Photo): string` | ArrayBuffer を ObjectURL に変換（表示用） |

---

## ProfileService

**責務**: おはぎのプロファイル情報（名前・生年月日）の読み書きを提供する

| メソッド | 説明 |
|---------|------|
| `get(): Promise<Profile \| undefined>` | プロファイル取得（id=1固定） |
| `save(data): Promise<void>` | プロファイルを作成または上書き保存 |

---

## Zustand Stores

### useRecordStore

**責務**: 記録リスト・選択期間の状態を管理し、RecordService 呼び出しを仲介する

| 状態/アクション | 型・説明 |
|----------------|---------|
| `records` | `GrowthRecord[]` — 現在の記録リスト |
| `isLoading` | `boolean` |
| `period` | `PeriodFilter` |
| `fetchRecords()` | IndexedDB から記録を取得してストアを更新 |
| `addRecord(data)` | 記録を作成してストアを更新 |
| `updateRecord(id, data)` | 記録を更新してストアを更新 |
| `deleteRecord(id)` | 記録と写真を削除してストアを更新 |
| `setPeriod(period)` | 期間フィルターを変更 |

### useProfileStore

**責務**: プロファイル状態を管理し、ProfileService 呼び出しを仲介する

| 状態/アクション | 型・説明 |
|----------------|---------|
| `profile` | `Profile \| null` |
| `fetchProfile()` | IndexedDB からプロファイルを取得 |
| `saveProfile(data)` | プロファイルを保存してストアを更新 |

### useUIStore

**責務**: UI のトランジェント状態（トースト・確認ダイアログ・モーダル）を管理する

| 状態/アクション | 型・説明 |
|----------------|---------|
| `toast` | `{message: string, type: 'success'\|'error'} \| null` |
| `confirmDialog` | `{message: string, onConfirm: () => void} \| null` |
| `activePhotoId` | `number \| null` — 拡大表示中の写真ID |
| `showToast(message, type)` | トーストを3秒表示 |
| `showConfirm(message, onConfirm)` | 確認ダイアログを表示 |
| `openPhoto(id)` / `closePhoto()` | 写真モーダルの開閉 |

---

## imageCompressor ユーティリティ

**責務**: browser-image-compression を使い、アップロード前に画像を2MB以内に圧縮する

```typescript
async function compressImage(file: File): Promise<File>
// maxSizeMB: 2, useWebWorker: true
// 圧縮失敗時は Error をスロー（SECURITY-15）
```
