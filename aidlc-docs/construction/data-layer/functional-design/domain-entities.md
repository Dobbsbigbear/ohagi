# ドメインエンティティ — Unit 1: データ層

---

## エンティティ一覧

| エンティティ | 説明 | 永続化 | 多重度 |
|------------|------|-------|-------|
| GrowthRecord | おはぎの体重記録 | IndexedDB: records | 0..* |
| Photo | 記録に紐づく写真 | IndexedDB: photos | 0..* per GrowthRecord |
| Profile | おはぎのプロファイル | IndexedDB: profile | 1（シングルトン） |

---

## GrowthRecord

### 概念定義
「おはぎ」の特定日時における体重記録。ユーザーが手動で作成・編集・削除する。

### フィールド定義

| フィールド | 型 | 必須 | 制約 | 説明 |
|----------|---|------|------|------|
| `id` | number (auto) | システム付与 | 正の整数・自動採番 | IndexedDB の主キー |
| `date` | string (ISO 8601) | 必須 | YYYY-MM-DD 形式 | 記録日（時刻なし） |
| `weightKg` | number | 必須 | 0.01 ≤ x < 99.0、小数点2桁以内 | 体重（kg） |
| `notes` | string | 任意 | 最大500文字 | メモ・備考 |
| `createdAt` | string (ISO 8601) | システム付与 | UTC datetime | 作成日時 |
| `updatedAt` | string (ISO 8601) | システム付与 | UTC datetime、createdAt 以降 | 最終更新日時 |

### 不変条件
- `id` は一度設定されたら変更不可
- `createdAt` は一度設定されたら変更不可
- `updatedAt` は編集のたびに現在時刻に更新される
- `date` は将来の日付を許可する（予測記録のユースケースは現在なしだが制限は設けない）

### ライフサイクル
```
[作成] → ACTIVE → [編集] → ACTIVE → [削除] → DELETED
                              ↑____|
```
- 削除は論理削除ではなく物理削除（IndexedDB から完全除去）
- 削除時に紐づく Photo エンティティも連鎖削除される

---

## Photo

### 概念定義
GrowthRecord に紐づく写真データ。バイナリ（ArrayBuffer）として IndexedDB に格納する。ファイルシステムや外部ストレージには保存しない。

### フィールド定義

| フィールド | 型 | 必須 | 制約 | 説明 |
|----------|---|------|------|------|
| `id` | number (auto) | システム付与 | 正の整数・自動採番 | IndexedDB の主キー |
| `recordId` | number | 必須 | 対応する GrowthRecord.id が存在すること | 外部キー |
| `data` | ArrayBuffer | 必須 | 最大 2,097,152 bytes（2MB） | 圧縮済み画像バイナリ |
| `mimeType` | string | 必須 | "image/jpeg" または "image/png" または "image/webp" | MIMEタイプ |
| `sizeBytes` | number | 必須 | 1 ≤ x ≤ 2,097,152 | 実際のバイト数（圧縮後） |
| `createdAt` | string (ISO 8601) | システム付与 | UTC datetime | 保存日時 |

### 不変条件
- `id`・`recordId`・`createdAt` は一度設定されたら変更不可
- `data` の `sizeBytes` は `data.byteLength` と一致する
- `recordId` の参照先 GrowthRecord が削除された場合、Photo も削除される（サービス層が担保）

### ObjectURL 管理
- Photo は永続化後に `URL.createObjectURL(new Blob([data], { type: mimeType }))` で表示用 URL を生成する
- ObjectURL はコンポーネントのアンマウント時またはPhoto削除時に `URL.revokeObjectURL()` で必ず解放する
- ObjectURL 自体は永続化しない（都度生成する）

### ライフサイクル
```
[選択・圧縮] → [保存: ArrayBufferとして格納] → STORED → [削除] → DELETED
                                                              ↑ ObjectURL revoke
```

---

## Profile

### 概念定義
「おはぎ」のプロファイル情報。アプリ全体でシングルトン（常に1件のみ存在）。

### フィールド定義

| フィールド | 型 | 必須 | 制約 | 説明 |
|----------|---|------|------|------|
| `id` | number | 固定値 `1` | 常に 1（シングルトン） | IndexedDB の主キー |
| `name` | string | 必須 | 1〜50文字、空白のみは不可 | おはぎの名前 |
| `birthDate` | string (ISO 8601) | 任意 | YYYY-MM-DD 形式、現在日付以前 | 誕生日 |
| `updatedAt` | string (ISO 8601) | システム付与 | UTC datetime | 最終更新日時 |

### 不変条件
- `id` は常に `1`（1件のみ存在する）
- `name` は空文字・空白のみを許可しない
- `birthDate` が指定された場合、未来の日付は拒否する

### 初期状態
- アプリ初回起動時、Profile は存在しない（`get()` は `undefined` を返す）
- Profile がない場合、ホーム画面はデフォルト名「おはぎ」を表示する
- 初回保存時に `id: 1` で新規作成される

---

## エンティティ間リレーション

```
Profile (1)
    （独立。GrowthRecord・Photo とリレーションなし）

GrowthRecord (0..*)
    └── Photo (0..*) ← recordId 外部キー
```

### リレーション制約

| リレーション | カーディナリティ | 削除時の振る舞い |
|------------|---------------|---------------|
| GrowthRecord → Photo | 1 対 0..* | GrowthRecord 削除時に紐づく全 Photo を連鎖削除 |
| Photo → GrowthRecord | N 対 1 | GrowthRecord なしの Photo は存在しない（孤立 Photo 禁止） |

---

## IndexedDB スキーマ定義（Dexie.js）

```typescript
// OhagiDatabase スキーマ（Dexie.js バージョン 1）
{
  records: '++id, date, createdAt',  // id: 自動採番, date/createdAt: インデックス
  photos:  '++id, recordId',          // id: 自動採番, recordId: インデックス（外部キー相当）
  profile: 'id'                       // id: 主キー（常に 1）
}
```

### インデックス設計の理由
- `records.date`: 期間フィルタリングクエリ用
- `records.createdAt`: 登録順ソート用
- `photos.recordId`: 記録別写真一覧・連鎖削除クエリ用
