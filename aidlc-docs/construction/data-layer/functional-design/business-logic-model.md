# ビジネスロジックモデル — Unit 1: データ層

---

## BL-01: 体重記録フロー

### 概要
ユーザーが体重・日付・メモを入力し、バリデーション後に IndexedDB へ保存する。

### フロー定義

```
入力: { date: string, weightKg: string, notes?: string }
出力: { id: number } | { error: string }

1. [バリデーション]
   - validators.validateWeight(weightKg)
   - エラーあり → エラーメッセージを返す（保存なし）
   - エラーなし → 次へ

2. [データ変換]
   - weightKg = parseFloat(weightKg)
   - weightKg = Math.round(weightKg * 100) / 100  // 小数点2桁に丸め
   - createdAt = new Date().toISOString()
   - updatedAt = createdAt

3. [永続化]
   - RecordService.create({ date, weightKg, notes, createdAt, updatedAt })
   - OhagiDatabase.records.add(data) → newId を返す

4. [状態更新]
   - useRecordStore.records に新しい GrowthRecord を追加
   - isLoading = false

5. [副作用]
   - useUIStore.showToast("保存しました", "success")
   - React Router: navigate("/timeline")
```

### エラーハンドリング
- IndexedDB 書き込みエラー → `useUIStore.showToast("データの保存に失敗しました", "error")`
- エラー詳細はコンソールログに出力（本番環境ではスタックトレース非表示 — SECURITY-15）

---

## BL-02: 写真添付フロー

### 概要
ユーザーが写真ファイルを選択し、2MB 以内に圧縮してから ArrayBuffer として IndexedDB へ保存する。

### フロー定義

```
入力: File[]（最大5ファイル）
出力: void（成功） | void（失敗時トースト表示）

前提: GrowthRecord の保存（BL-01）が完了していること

1. [枚数チェック]
   - files.length > 5 → エラートースト（BR-02-1）
   - files.length ≤ 5 → 次へ

2. [各ファイルに対してループ処理]
   FOR each file IN files:

   a. [形式チェック]
      - file.type が image/jpeg | image/png | image/webp 以外 → エラートースト（BR-02-6）・スキップ

   b. [圧縮]
      - imageCompressor.compressImage(file)
        → browser-image-compression({ maxSizeMB: 2, useWebWorker: true })
      - 圧縮失敗 → エラートースト（BR-02-4）・スキップ

   c. [サイズ確認]
      - compressedFile.size > 2,097,152 → エラートースト（BR-02-4）・スキップ

   d. [ArrayBuffer変換]
      - arrayBuffer = await compressedFile.arrayBuffer()

   e. [永続化]
      - PhotoService.create(recordId, arrayBuffer, file.type)
      - OhagiDatabase.photos.add({ recordId, data: arrayBuffer, mimeType, sizeBytes: arrayBuffer.byteLength, createdAt })

3. [完了]
   - 保存成功した写真数 > 0 → 特別な通知なし（BL-01のトーストで代替）
   - 全ファイルが失敗 → エラートースト表示済み
```

---

## BL-03: 記録編集フロー

### 概要
既存の GrowthRecord の体重・日付・メモを更新する。写真の追加・削除も可能。

### フロー定義

```
入力: { id: number, date?: string, weightKg?: string, notes?: string }
出力: void（成功） | { error: string }（バリデーション失敗）

1. [既存レコード取得]
   - RecordService.getById(id)
   - 存在しない場合 → エラートースト（"記録が見つかりません"）

2. [バリデーション]（変更フィールドのみ）
   - weightKg が指定された場合: validators.validateWeight(weightKg)
   - エラーあり → エラーメッセージを返す

3. [データ変換]
   - 変更されたフィールドのみ更新
   - updatedAt = new Date().toISOString()

4. [永続化]
   - RecordService.update(id, { ...changes, updatedAt })
   - OhagiDatabase.records.update(id, changes)

5. [状態更新]
   - useRecordStore.records の対象エントリを更新

6. [副作用]
   - useUIStore.showToast("更新しました", "success")
   - React Router: navigate(-1)（前の画面に戻る）
```

---

## BL-04: 記録削除フロー（連鎖削除）

### 概要
GrowthRecord を削除する際、紐づく Photo を先に削除してから Record を削除する。

### フロー定義

```
入力: id: number
出力: void

前提: useUIStore.showConfirm で確認済みであること

1. [写真の連鎖削除]
   - PhotoService.deleteByRecordId(id)
   - OhagiDatabase.photos.where('recordId').equals(id).delete()
   - 削除件数を記録（ログ用）

2. [記録の削除]
   - RecordService.delete(id)
   - OhagiDatabase.records.delete(id)

3. [状態更新]
   - useRecordStore.records から id が一致するエントリを除去

4. [副作用]
   - useUIStore.showToast("削除しました", "success")

注意: ステップ1と2の間でエラーが発生した場合、
      すでに削除された Photo は復元されない（ベストエフォート）。
      GrowthRecord は削除されずに残る（整合性を優先）。
```

---

## BL-05: 写真単体削除フロー

### 概要
GrowthRecord は削除せず、Photo のみを削除する。

### フロー定義

```
入力: photoId: number
出力: void

前提: useUIStore.showConfirm で確認済みであること

1. [ObjectURL 解放]
   - 表示中の ObjectURL があれば URL.revokeObjectURL(objectUrl)

2. [永続化（削除）]
   - PhotoService.delete(photoId)
   - OhagiDatabase.photos.delete(photoId)

3. [状態更新]
   - PhotoGalleryPage のサムネイルリストから photoId を除去

4. [副作用]
   - PhotoModal を閉じる（useUIStore.closePhoto()）
   - useUIStore.showToast("写真を削除しました", "success")
```

---

## BL-06: プロファイル管理フロー

### 概要
おはぎのプロファイル（名前・生年月日）を保存・取得する。シングルトンパターン（常に id: 1）。

### 取得フロー

```
1. [取得]
   - ProfileService.get()
   - OhagiDatabase.profile.get(1)
   - 存在しない場合 → undefined を返す（エラーではない）

2. [状態更新]
   - useProfileStore.profile に取得データをセット
   - profile が undefined の場合、ProfilePage でデフォルト値を表示
```

### 保存フロー

```
入力: { name: string, birthDate?: string }
出力: void | { error: string }

1. [バリデーション]
   - validators.validateProfile({ name, birthDate })
   - エラーあり → エラーメッセージを返す

2. [データ変換]
   - updatedAt = new Date().toISOString()

3. [永続化（Upsert）]
   - ProfileService.save({ id: 1, name, birthDate, updatedAt })
   - OhagiDatabase.profile.put({ id: 1, name, birthDate, updatedAt })
   （put は insert or update の Upsert 動作）

4. [状態更新]
   - useProfileStore.profile を更新

5. [副作用]
   - useUIStore.showToast("プロファイルを保存しました", "success")
```

---

## BL-07: 期間フィルタリングロジック

### 概要
記録の配列を指定した期間でフィルタリングする。`dateUtils.filterByPeriod` で実装。

### アルゴリズム

```
入力: records: GrowthRecord[], period: "all" | "6m" | "3m" | "1m"
出力: GrowthRecord[]（フィルタリング済み）

1. period === "all" → records をそのまま返す

2. period が "6m" | "3m" | "1m" の場合:
   - today = 今日の日付（時刻なし）
   - startDate = today から N ヶ月前（monthsMap: {"6m": 6, "3m": 3, "1m": 1}）
   - return records.filter(r => r.date >= startDate && r.date <= today)
     （YYYY-MM-DD 文字列の辞書順比較で正しく動作する）
```

### 境界値の扱い
- `startDate` の当日を含む（inclusive）
- `today` を含む（inclusive）
- 文字列の辞書順比較（ISO 8601 の YYYY-MM-DD は辞書順 = 時系列順）

---

## BL-08: 初回起動時の初期化

### 概要
アプリ初回起動時の状態確認と初期表示制御。

### フロー

```
1. OhagiDatabase インスタンスを作成（Dexie.js）
   - DB が存在しない場合: バージョン1スキーマを作成
   - DB が既存の場合: 接続のみ

2. useRecordStore.fetchRecords()
   - RecordService.getAll() → records[]
   - records が空 → ホームに "最初の記録を追加しよう" のEmptyState表示

3. useProfileStore.fetchProfile()
   - ProfileService.get() → Profile | undefined
   - undefined → ホームにデフォルト名 "おはぎ" を表示
```
