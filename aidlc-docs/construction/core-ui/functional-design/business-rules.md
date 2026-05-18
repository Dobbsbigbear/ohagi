# Business Rules — Unit 2: コアUI

## 体重記録フォーム (RecordFormPage)

### BR-01: 体重バリデーション
- `validateWeight(weightKg)` を保存前に実行（Unit 1 実装済み）
- エラーがある場合は保存を中断し、`weightError` に表示
- エラーは文字入力のたびに即時クリア（`onChange` で `weightError = null`）

### BR-02: 記録日デフォルト値
- 新規モード: 今日の日付（`new Date().toISOString().split('T')[0]`）
- 編集モード: 既存記録の `date` 値
- 日付フィールドは必須（空文字不可）

### BR-03: 写真添付上限
- 合計（既存の残存 + 新規）が 5 枚を超える追加を UI が拒否する
- 上限超過時: ファイル選択ダイアログを開かずにエラートーストを表示
  - メッセージ: 「写真は最大5枚まで添付できます」

### BR-04: 写真ファイル形式
- `accept="image/*"` を input に指定（OS レベルのフィルタリング）
- 形式チェックは OS/ブラウザに委任

### BR-05: 写真削除（フォーム送信前）
- 既存写真（編集モード）: ×ボタン押下で `photosToDelete` に ID を追加、プレビューを非表示
  - DB からの削除はフォーム保存時に実行（フォームキャンセル時は削除しない）
- 新規写真: ×ボタン押下で `newFiles[index]`, `newPreviewUrls[index]` を除去
  - ObjectURL を `URL.revokeObjectURL` で即時解放

### BR-06: 保存フロー（新規モード）
1. `validateWeight(weightKg)` → エラーがあれば中断
2. 各 `newFiles[i]` を `compressImage(file)` で圧縮
3. `RecordService.create(record)` で記録を作成
4. 各圧縮済みファイルを `file.arrayBuffer()` → `PhotoService.create(recordId, buffer, mimeType)`
5. `useRecordStore.addRecord` は内部で Step 3 を実行（ストア経由）
   - 写真は RecordFormPage 内で直接 PhotoService を呼ぶ（ストア外）
6. 保存成功後: `/timeline` へ遷移
7. 保存成功トースト: 「記録を保存しました」（success）
8. エラー時: エラートースト表示、`isSubmitting = false`

### BR-07: 保存フロー（編集モード）
1. `validateWeight(weightKg)` → エラーがあれば中断
2. `photosToDelete` の各 ID を `PhotoService.delete(id)` で削除
3. 各 `newFiles[i]` を `compressImage(file)` で圧縮 → `PhotoService.create`
4. `useRecordStore.updateRecord(id, { date, weightKg, notes })` で記録更新
5. 保存成功後: `/timeline` へ遷移
6. 保存成功トースト: 「記録を更新しました」（success）

---

## ナビゲーション規則

### BR-08: BottomNav アクティブ表示
- `/record?id=xxx` のとき「記録」タブ (`/record` path) をアクティブとする
- アクティブ判定: `location.pathname === tab.path`（クエリパラメータは無視）

### BR-09: RecordFormPage のキャンセル
- キャンセルボタン押下: `navigate(-1)`（履歴を1つ戻る）
- 未保存の入力は破棄（確認ダイアログなし）

### BR-10: 編集モード初期ロード失敗
- `getById(id)` が undefined を返した場合（不正な id）: トップ画面へリダイレクト
  - `navigate('/', { replace: true })`

---

## プロファイル編集 (ProfilePage)

### BR-11: バリデーション
- `validateProfile({ name, birthDate })` を保存前に実行（Unit 1 実装済み）
- `errors.name`, `errors.birthDate` があれば各フィールド下に表示

### BR-12: 保存フロー
1. `validateProfile` → エラーがあれば中断
2. `useProfileStore.saveProfile({ name, birthDate: birthDate || undefined })`
   - `saveProfile` 内でトースト「プロファイルを保存しました」（success）を表示
3. ProfilePage 自体は遷移しない（同ページに留まる）

---

## 共通UI制約

### BR-13: Toast 表示時間
- 3000ms 後に自動消滅（useUIStore 実装済み）

### BR-14: ConfirmDialog の操作
- 「確認」ボタン: `onConfirm()` 実行 → `closeConfirm()`
- 「キャンセル」ボタン: `closeConfirm()` のみ

### BR-15: LoadingSpinner 表示条件
- `isLoading = true` または `isSubmitting = true` のとき入力・ボタンを disabled にし、Spinner を表示

### BR-16: EmptyState 表示条件（Unit 2 責務分）
- HomePage: `records.length === 0` のとき EmptyState を表示
  - タイトル: 「まだ記録がありません」
  - アクション: 「記録を追加」→ `/record` へ遷移

---

## セキュリティ・安定性

### BR-17: ObjectURL 解放（PATTERN-02 準拠）
- RecordFormPage アンマウント時に全 ObjectURL を `revokeObjectURL` する
- 新規写真のプレビュー削除時も即時解放

### BR-18: エラー表示のユーザーフレンドリー化（SECURITY-02 準拠）
- ServiceError のメッセージはそのまま表示可
- 未知エラーは汎用メッセージ（「予期しないエラーが発生しました」）に変換
