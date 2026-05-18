# シーケンス図

---

## SD-01: 体重を記録する

```mermaid
sequenceDiagram
    autonumber
    participant User as 👤 おはぎの家族
    participant Form as RecordFormPage
    participant Val  as validators
    participant Store as useRecordStore
    participant RS   as RecordService
    participant DB   as OhagiDatabase
    participant UI   as useUIStore
    participant Router as ReactRouter

    User->>Form: 体重・日付・メモを入力して「保存」をタップ
    Form->>Val: validateWeight(weightKg)

    alt バリデーションエラー
        Val-->>Form: エラーメッセージ文字列
        Form-->>User: エラー表示（フィールド下）
    else バリデーション成功
        Val-->>Form: null
        Form->>Store: addRecord(date, weightKg, notes)
        Store->>RS: create(data)
        RS->>DB: records.add(data)
        DB-->>RS: newId
        RS-->>Store: newId
        Store-->>Form: records 更新
        Form->>UI: showToast(保存しました, success)
        Form->>Router: navigate(/timeline)
        Router-->>User: タイムライン画面へ遷移
    end
```

---

## SD-02: 写真を添付する（圧縮フロー）

```mermaid
sequenceDiagram
    autonumber
    participant User   as 👤 おはぎの家族
    participant Picker as PhotoPicker
    participant Comp   as imageCompressor
    participant Form   as RecordFormPage
    participant PS     as PhotoService
    participant DB     as OhagiDatabase
    participant UI     as useUIStore

    User->>Picker: 写真ファイルを選択
    Picker->>Picker: ファイル数チェック（最大5枚）

    loop 選択した各ファイル
        Picker->>Comp: compressImage(file)
        Note over Comp: maxSizeMB=2 / useWebWorker=true
        alt 圧縮成功
            Comp-->>Picker: compressedFile（2MB以下）
            Picker->>Picker: サムネイルプレビュー表示
        else 圧縮失敗
            Comp-->>Picker: Error
            Picker->>UI: showToast(画像処理失敗, error)
        end
    end

    Picker->>Form: onPhotosSelected(compressedFiles)
    Note over Form: 記録の保存が完了した後に写真を保存
    Form->>PS: create(recordId, arrayBuffer, mimeType)
    PS->>DB: photos.add(photoData)
    DB-->>PS: photoId
    PS-->>Form: photoId
```

---

## SD-03: 記録を削除する（写真含む）

```mermaid
sequenceDiagram
    autonumber
    participant User   as 👤 おはぎの家族
    participant TL     as TimelinePage
    participant UI     as useUIStore
    participant Dialog as ConfirmDialog
    participant Store  as useRecordStore
    participant RS     as RecordService
    participant PS     as PhotoService
    participant DB     as OhagiDatabase

    User->>TL: 「削除」ボタンをタップ
    TL->>UI: showConfirm(この記録を削除しますか？, onConfirm)
    UI-->>Dialog: render

    alt 削除を確定
        User->>Dialog: 「削除する」をタップ
        Dialog->>TL: onConfirm()
        TL->>Store: deleteRecord(id)
        Store->>RS: delete(id)
        RS->>PS: deleteByRecordId(id)
        PS->>DB: photos.where(recordId).delete()
        DB-->>PS: 削除件数
        RS->>DB: records.delete(id)
        DB-->>RS: void
        Store-->>TL: records 更新（対象エントリ除外）
        TL->>UI: showToast(削除しました, success)
        TL-->>User: タイムラインから対象エントリが消える
    else キャンセル
        User->>Dialog: 「キャンセル」をタップ
        Dialog->>UI: closeConfirm()
        UI-->>User: ダイアログ非表示
    end
```

---

## SD-04: 体重グラフを表示する（期間フィルター変更）

```mermaid
sequenceDiagram
    autonumber
    participant User   as 👤 おはぎの家族
    participant GP     as GraphPage
    participant Store  as useRecordStore
    participant RS     as RecordService
    participant DB     as OhagiDatabase
    participant Chart  as WeightChart
    participant Filter as PeriodFilter

    User->>GP: グラフ画面を開く
    GP->>Store: fetchRecords()
    Store->>RS: getAll()
    RS->>DB: records.orderBy(date).toArray()
    DB-->>RS: GrowthRecord[]
    RS-->>Store: GrowthRecord[]
    Store-->>GP: records 更新

    alt 記録が2件未満
        GP-->>User: EmptyState「記録が少なすぎます」
    else 記録が2件以上
        GP->>Chart: render(records, period=all)
        Chart-->>User: 折れ線グラフを表示

        User->>Filter: 「3ヶ月」をタップ
        Filter->>Store: setPeriod(3m)
        Store-->>GP: period 更新
        GP->>Chart: render(records, period=3m)
        Chart-->>User: 直近3ヶ月のグラフに再描画

        User->>Chart: データ点をタップ
        Chart-->>User: ツールチップ「日付 / 体重 kg」表示
    end
```

---

## SD-05: 写真一覧から写真を削除する

```mermaid
sequenceDiagram
    autonumber
    participant User    as 👤 おはぎの家族
    participant Gallery as PhotoGalleryPage
    participant PS      as PhotoService
    participant Thumb   as PhotoThumbnail
    participant Modal   as PhotoModal
    participant UI      as useUIStore
    participant DB      as OhagiDatabase

    User->>Gallery: 写真一覧画面を開く
    Gallery->>PS: getAllPhotoIds()
    PS->>DB: photos.toArray()
    DB-->>PS: id と recordId の一覧
    PS-->>Gallery: photoIds[]
    Gallery->>Thumb: render(photoId) × 件数
    Thumb->>PS: getById(photoId)
    PS->>DB: photos.get(photoId)
    DB-->>PS: Photo
    PS-->>Thumb: ObjectURL
    Thumb-->>User: サムネイル表示

    User->>Thumb: サムネイルをタップ
    Thumb->>UI: openPhoto(photoId)
    UI-->>Modal: render
    Modal->>PS: getById(photoId)
    PS-->>Modal: Photo（ObjectURL変換済み）
    Modal-->>User: 拡大写真＋記録情報＋削除ボタン

    User->>Modal: 「削除」をタップ
    Modal->>UI: showConfirm(この写真を削除しますか？, onConfirm)
    User->>UI: 「削除する」を選択
    UI->>Modal: onConfirm()
    Modal->>PS: delete(photoId)
    PS->>PS: URL.revokeObjectURL()
    PS->>DB: photos.delete(photoId)
    DB-->>PS: void
    Modal->>UI: closePhoto()
    Gallery-->>User: 写真一覧から対象サムネイルが消える
```
