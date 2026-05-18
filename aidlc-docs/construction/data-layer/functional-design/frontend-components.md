# フロントエンドコンポーネント設計 — Unit 1: データ層
## （ストア・ユーティリティ インターフェース仕様）

Unit 1 の「フロントエンドコンポーネント」は UI コンポーネントではなく、
UIから利用される**Zustandストア**と**ユーティリティ関数**のインターフェース定義である。

---

## useRecordStore

### 状態定義

| 状態 | 型 | 初期値 | 説明 |
|-----|---|-------|------|
| `records` | `GrowthRecord[]` | `[]` | 全体重記録（フィルタリング前） |
| `isLoading` | `boolean` | `false` | データ取得中フラグ |
| `period` | `"all" \| "6m" \| "3m" \| "1m"` | `"all"` | 現在の期間フィルター設定 |

### アクション定義

| アクション | シグネチャ | 説明 | 副作用 |
|----------|----------|------|-------|
| `fetchRecords` | `() => Promise<void>` | 全記録を IndexedDB から取得して `records` にセット | `isLoading` を true/false に変更 |
| `addRecord` | `(data: Omit<GrowthRecord, 'id' \| 'createdAt' \| 'updatedAt'>) => Promise<void>` | 新規記録を作成して `records` に追加 | RecordService.create 呼び出し |
| `updateRecord` | `(id: number, data: Partial<Omit<GrowthRecord, 'id' \| 'createdAt'>>) => Promise<void>` | 既存記録を更新 | RecordService.update 呼び出し |
| `deleteRecord` | `(id: number) => Promise<void>` | 記録と紐づく写真を連鎖削除 | RecordService.delete + PhotoService.deleteByRecordId |
| `setPeriod` | `(period: "all" \| "6m" \| "3m" \| "1m") => void` | 期間フィルター設定を変更 | なし（同期処理） |

### 派生データ（セレクター）

| セレクター | 型 | 説明 |
|----------|---|------|
| `filteredRecords` | `GrowthRecord[]` | `period` でフィルタリングした記録（`dateUtils.filterByPeriod` を適用） |
| `latestRecord` | `GrowthRecord \| undefined` | 最新の記録（date 降順1件目） |

### インタラクションフロー

```
コンポーネントマウント時:
  useEffect(() => { fetchRecords() }, [])

記録追加時:
  addRecord(data) → RecordService.create(data) → records に append → isLoading = false

削除時:
  deleteRecord(id) → PhotoService.deleteByRecordId(id) → RecordService.delete(id) → records から除去

期間変更時（同期）:
  setPeriod("3m") → period = "3m" → filteredRecords が即座に再計算
```

---

## useProfileStore

### 状態定義

| 状態 | 型 | 初期値 | 説明 |
|-----|---|-------|------|
| `profile` | `Profile \| null` | `null` | おはぎのプロファイル（null = 未設定） |
| `isLoading` | `boolean` | `false` | データ取得中フラグ |

### アクション定義

| アクション | シグネチャ | 説明 | 副作用 |
|----------|----------|------|-------|
| `fetchProfile` | `() => Promise<void>` | IndexedDB からプロファイルを取得 | `isLoading` 変更 |
| `saveProfile` | `(data: Omit<Profile, 'id' \| 'updatedAt'>) => Promise<void>` | プロファイルを保存（Upsert） | ProfileService.save 呼び出し |

### 表示ルール

```
profile === null:
  - ホーム画面のおはぎ名 = "おはぎ"（デフォルト）
  - 誕生日 = 表示なし

profile !== null:
  - ホーム画面のおはぎ名 = profile.name
  - 誕生日 = profile.birthDate（ある場合）
```

---

## useUIStore

### 状態定義

| 状態 | 型 | 初期値 | 説明 |
|-----|---|-------|------|
| `toast` | `ToastState \| null` | `null` | 表示中のトースト情報（null = 非表示） |
| `confirmDialog` | `ConfirmDialogState \| null` | `null` | 表示中の確認ダイアログ（null = 非表示） |
| `activePhotoId` | `number \| null` | `null` | 拡大表示中の写真ID（null = モーダル非表示） |

### ToastState 型

```typescript
type ToastState = {
  message: string;
  type: "success" | "error" | "info";
  id: number;  // ユニーク ID（複数トースト管理用）
};
```

### ConfirmDialogState 型

```typescript
type ConfirmDialogState = {
  message: string;
  onConfirm: () => void;
};
```

### アクション定義

| アクション | シグネチャ | 説明 | 副作用 |
|----------|----------|------|-------|
| `showToast` | `(message: string, type: "success" \| "error" \| "info") => void` | トーストを表示（3秒後に自動消去） | setTimeout で `toast = null` |
| `hideToast` | `() => void` | トーストを即時消去 | — |
| `showConfirm` | `(message: string, onConfirm: () => void) => void` | 確認ダイアログを表示 | — |
| `closeConfirm` | `() => void` | 確認ダイアログを閉じる | — |
| `openPhoto` | `(photoId: number) => void` | 写真モーダルを開く | — |
| `closePhoto` | `() => void` | 写真モーダルを閉じる | — |

### トーストの自動消去

```
showToast("保存しました", "success") が呼ばれると:
1. toast = { message, type, id: Date.now() }
2. setTimeout(() => { toast = null }, 3000)
3. 新しい showToast 呼び出しで既存の setTimeout をキャンセル（debounce的動作）
```

---

## imageCompressor インターフェース

### 関数シグネチャ

```typescript
function compressImage(file: File): Promise<File>
```

### 動作仕様

| パラメータ | 値 | 説明 |
|----------|---|------|
| `maxSizeMB` | `2` | 最大サイズ（2MB） |
| `maxWidthOrHeight` | `1920` | 最大解像度（長辺） |
| `useWebWorker` | `true` | メインスレッドブロックを防ぐ |
| `fileType` | 入力の mimeType | 形式を維持 |
| `initialQuality` | `0.8` | 初期品質（JPEG/WebP） |

### エラーハンドリング

```
圧縮成功 → compressedFile（File オブジェクト、sizeBytes ≤ 2,097,152）
圧縮失敗 → Error をスロー
  ↓
呼び出し元（PhotoPicker）で catch → useUIStore.showToast("画像処理に失敗しました", "error")
```

---

## validators インターフェース

### validateWeight

```typescript
function validateWeight(value: string | number): string | null
// 戻り値: エラーメッセージ文字列 | null（正常）
```

| 入力 | 戻り値 |
|-----|-------|
| `""` / `undefined` / `null` | `"体重を入力してください"` |
| 数値に変換できない文字列 | `"体重は数値で入力してください"` |
| `<= 0` | `"体重は0より大きい値を入力してください"` |
| `>= 99.0` | `"体重は99kg未満で入力してください"` |
| 有効な範囲内の数値 | `null` |

### validateProfile

```typescript
function validateProfile(data: { name: string; birthDate?: string }): Record<string, string>
// 戻り値: フィールド名 → エラーメッセージのオブジェクト（空オブジェクトは正常）
```

| 入力 | 戻り値 |
|-----|-------|
| `name: ""` | `{ name: "名前を入力してください" }` |
| `name: "   "` | `{ name: "名前を入力してください" }` |
| `name.length > 50` | `{ name: "名前は50文字以内で入力してください" }` |
| `birthDate: "2030-01-01"` (未来) | `{ birthDate: "誕生日は今日以前の日付を入力してください" }` |
| 全て有効 | `{}` |

---

## dateUtils インターフェース

### formatDate

```typescript
function formatDate(dateStr: string): string
// 入力: "2024-03-15" → 出力: "2024年3月15日"
```

### formatDateTime

```typescript
function formatDateTime(isoStr: string): string
// 入力: "2024-03-15T10:30:00.000Z" → 出力: "2024年3月15日 19:30"（JST表示）
```

### filterByPeriod

```typescript
function filterByPeriod(
  records: GrowthRecord[],
  period: "all" | "6m" | "3m" | "1m"
): GrowthRecord[]
// 入力: 全記録 + 期間指定
// 出力: フィルタリング済み記録（date 昇順維持）
```

| period | フィルタリング条件 |
|--------|----------------|
| `"all"` | フィルタリングなし（全件返却） |
| `"6m"` | 直近6ヶ月以内の記録のみ |
| `"3m"` | 直近3ヶ月以内の記録のみ |
| `"1m"` | 直近1ヶ月以内の記録のみ |
