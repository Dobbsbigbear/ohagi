# Business Logic Model — Unit 2: コアUI

## Journey 1: ホーム画面表示 (US-01)

```
ユーザー → アプリ起動
         → HomePage マウント
         → useRecordStore.fetchRecords() (records が空の場合)
         → selectLatestRecord(state) → latestRecord
         ┌─ latestRecord が存在する場合
         │   → PhotoService.getByRecordId(latestRecord.id) → photos
         │   ┌─ photos[0] が存在する場合
         │   │   → PhotoService.toObjectURL(photos[0]) → latestPhotoUrl
         │   │   → 最新写真をメインビジュアルとして表示
         │   └─ photos[0] が存在しない場合
         │       → 写真なしで体重・日付のみ表示
         └─ latestRecord が存在しない場合
             → EmptyState 表示（「まだ記録がありません」+ 「記録を追加」ボタン）

アンマウント → URL.revokeObjectURL(latestPhotoUrl)
```

---

## Journey 2: 体重記録（新規）(US-02, US-03)

```
ユーザー → BottomNav「記録」タブ または ホームの「記録を追加」ボタン押下
         → /record に遷移（id パラメータなし）
         → RecordFormPage マウント（新規モード）
         → 初期値セット:
             date = 今日の日付
             weightKg = ''
             notes = ''
             existingPhotos = []
             newFiles = []

[体重入力]
ユーザー → WeightInput に値入力
         → onChange: weightKg 更新, weightError = null

[写真追加]
ユーザー → PhotoPicker の「写真を追加」ボタン押下
         → input[type=file] 起動
         → ファイル選択後:
             合計枚数 (0 + newFiles.length + selected.length) が 5 超ならトースト → 中断
             各 File を FileReader/createObjectURL でプレビューURL生成
             newFiles に追加、newPreviewUrls に追加

[写真削除（送信前）]
ユーザー → サムネイルの×ボタン押下
         → URL.revokeObjectURL(newPreviewUrls[index])
         → newFiles, newPreviewUrls から index 除去

[保存]
ユーザー → 「保存」ボタン押下
         → isSubmitting = true
         → validateWeight(weightKg) → エラーがあれば weightError セット → 中断
         → 各 newFiles[i] を compressImage() で圧縮
         → useRecordStore.addRecord({ date, weightKg: parseFloat(weightKg), notes, createdAt, updatedAt })
             → 内部: RecordService.create → recordId 取得
         → 各圧縮済み File:
             buffer = await file.arrayBuffer()
             PhotoService.create(recordId, buffer, file.type)
         → showToast('記録を保存しました', 'success')
         → navigate('/timeline')
         ┌─ エラー発生時:
         │   → showToast(errorMessage, 'error')
         └─  isSubmitting = false
```

---

## Journey 2a: 体重記録（編集）(US-02, US-03)

```
ユーザー → タイムラインの「編集」ボタン押下（Unit 3 起点）
         → /record?id=123 に遷移
         → RecordFormPage マウント（編集モード、id=123）
         → isLoading = true
         → RecordService.getById(123) → record
             if undefined → navigate('/', { replace: true })
         → PhotoService.getByRecordId(123) → existingPhotos
         → 各写真を PhotoService.toObjectURL → existingPhotoUrls
         → フォーム初期値:
             date = record.date
             weightKg = String(record.weightKg)
             notes = record.notes ?? ''
         → isLoading = false

[保存]
ユーザー → 「保存」ボタン押下
         → validateWeight(weightKg) → エラーがあれば中断
         → photosToDelete の各 id → PhotoService.delete(id)
         → 各 newFiles[i] を圧縮 → PhotoService.create(123, buffer, type)
         → useRecordStore.updateRecord(123, { date, weightKg: parseFloat(weightKg), notes })
         → showToast('記録を更新しました', 'success')
         → navigate('/timeline')

アンマウント → existingPhotoUrls.forEach(URL.revokeObjectURL)
              newPreviewUrls.forEach(URL.revokeObjectURL)
```

---

## Journey 5: プロファイル編集 (US-10)

```
ユーザー → BottomNav からプロファイル画面へ（Unit 3 タイムライン等経由）
         ※ Unit 2 時点では直接 /profile に遷移想定

         → ProfilePage マウント
         → useProfileStore.fetchProfile()
         → profile がある場合: name, birthDate をフォームに反映

[保存]
ユーザー → 「保存」ボタン押下
         → validateProfile({ name, birthDate }) → errors があれば表示 → 中断
         → isSubmitting = true
         → useProfileStore.saveProfile({ name, birthDate: birthDate || undefined })
             → 内部: ProfileService.save → showToast('プロファイルを保存しました', 'success')
         → isSubmitting = false
         （遷移なし、同ページに留まる）
```

---

## 共通インタラクション

### Toast 表示フロー
```
サービス/ストアエラー → useUIStore.showToast(message, 'error')
操作成功 → useUIStore.showToast(message, 'success')
         → 3000ms 後自動消滅
         → ユーザーが × ボタン押下: hideToast()
```

### ConfirmDialog フロー（Unit 3 操作起点だが、AppLayout は Unit 2 担当）
```
Unit 3 コンポーネント → useUIStore.showConfirm('削除しますか？', () => deleteRecord(id))
                     → AppLayout がダイアログを描画
                     → ユーザー「確認」→ onConfirm() 実行 → closeConfirm()
                     → ユーザー「キャンセル」→ closeConfirm()
```

### BottomNav アクティブ制御
```
任意のナビゲーション → useLocation().pathname
                    → pathname が tab.path と一致 → アクティブスタイル適用
                    → /record?id=xxx → pathname = '/record' → 「記録」タブがアクティブ
```
