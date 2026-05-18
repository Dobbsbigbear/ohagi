# コンポーネントストーリー（As / I want to / So that + Given / When / Then）

---

## Pages

### HomePage

**ストーリー**
```
As おはぎの家族,
I want to see Ohagi's latest weight and photo on the home screen,
So that I can grasp her current status at a glance every time I open the app.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 記録が1件以上ある | ホーム画面を開く | 最新体重・記録日・最新写真が表示される |
| 2 | 記録が0件 | ホーム画面を開く | 「最初の記録を追加しよう」の EmptyState が表示される |
| 3 | プロファイルが登録済み | ホーム画面を開く | おはぎの名前が画面上部に表示される |
| 4 | プロファイルが未登録 | ホーム画面を開く | デフォルト名「おはぎ」が表示される |

---

### RecordFormPage（新規モード）

**ストーリー**
```
As おはぎの家族,
I want to quickly enter Ohagi's weight and optionally attach photos,
So that I can create a new growth record without friction.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 新規記録フォームを開く | フォームが表示される | 日時フィールドにデフォルトで現在日時が入力されている |
| 2 | 体重に「3.45」を入力し保存 | 「保存」をタップ | IndexedDB に記録が保存され、タイムラインへ遷移する |
| 3 | 体重に「0」を入力し保存 | 「保存」をタップ | バリデーションエラー「0.01kg以上を入力してください」が表示される |
| 4 | 体重に「abc」を入力し保存 | 「保存」をタップ | バリデーションエラー「数値を入力してください」が表示される |
| 5 | 保存に成功 | 保存処理が完了 | 「保存しました」トーストが表示される |

---

### RecordFormPage（編集モード）

**ストーリー**
```
As おはぎの家族,
I want to correct a past record's weight or date,
So that my growth data remains accurate.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 既存記録の編集フォームを開く | フォームが表示される | 既存の体重・日時・メモが初期値として表示される |
| 2 | 体重を修正して保存 | 「保存」をタップ | IndexedDB の記録が更新され、タイムラインへ遷移する |
| 3 | 「キャンセル」をタップ | — | 変更は保存されず前の画面に戻る |

---

### TimelinePage

**ストーリー**
```
As おはぎの家族,
I want to browse all growth records in chronological order,
So that I can review Ohagi's history and manage individual entries.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 記録が3件ある | タイムライン画面を開く | 記録が新しい順（降順）に3件表示される |
| 2 | 記録が0件 | タイムライン画面を開く | EmptyState が表示される |
| 3 | タイムラインに記録がある | 「削除」をタップ | 確認ダイアログが表示される |
| 4 | 確認ダイアログで「削除する」を選択 | — | 記録がタイムラインから消え「削除しました」トーストが表示される |
| 5 | 「編集」をタップ | — | RecordFormPage（編集モード）へ遷移する |

---

### GraphPage

**ストーリー**
```
As おはぎの家族,
I want to see Ohagi's weight plotted as a line graph with a period filter,
So that I can visually understand her growth trend over time.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 記録が2件以上ある | グラフ画面を開く | 折れ線グラフが表示される |
| 2 | 記録が1件以下 | グラフ画面を開く | 「記録が少なすぎます」EmptyState が表示される |
| 3 | グラフが表示されている | 「3ヶ月」をタップ | 直近3ヶ月のデータだけが描画される |
| 4 | グラフが表示されている | データ点をタップ | ツールチップに記録日と体重が表示される |
| 5 | スマートフォン縦向き | グラフ画面を開く | グラフが画面幅に収まり操作できる |

---

### PhotoGalleryPage

**ストーリー**
```
As おはぎの家族,
I want to browse all of Ohagi's photos in a thumbnail grid,
So that I can relive her growth visually and manage individual photos.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 写真が6枚ある | 写真一覧画面を開く | 3列グリッドで6枚のサムネイルが表示される |
| 2 | 写真が0件 | 写真一覧画面を開く | EmptyState が表示される |
| 3 | サムネイルが表示されている | サムネイルをタップ | 拡大モーダルが開く |
| 4 | 拡大モーダルが開いている | 「削除」をタップ | 確認ダイアログが表示される |
| 5 | 確認ダイアログで削除を確定 | — | 写真が削除され一覧からサムネイルが消える（記録は残る）|

---

### ProfilePage

**ストーリー**
```
As おはぎの家族,
I want to register and update Ohagi's name and birthday,
So that the app feels personalized and her profile is always accurate.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | プロファイルが未登録 | プロファイル画面を開く | 名前・生年月日フィールドが空で表示される |
| 2 | プロファイルが登録済み | プロファイル画面を開く | 既存の名前・生年月日が表示される |
| 3 | 名前を入力して保存 | 「保存」をタップ | IndexedDB にプロファイルが保存され「保存しました」トーストが表示される |
| 4 | 名前を空にして保存 | 「保存」をタップ | バリデーションエラー「名前を入力してください」が表示される |
| 5 | 保存に成功 | — | ホーム画面の名前表示が更新される |

---

## Layout Components

### AppLayout

**ストーリー**
```
As おはぎの家族,
I want a consistent layout with navigation on every screen,
So that I can always find my way around the app.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | アプリを起動する | いずれかの画面を開く | BottomNav が常に表示される |
| 2 | タイムライン画面にいる | BottomNav の「ホーム」をタップ | ホーム画面へ遷移する |

---

### BottomNav

**ストーリー**
```
As おはぎの家族,
I want a bottom navigation bar with clear icons,
So that I can switch between main sections with one tap.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | タイムライン画面にいる | BottomNav を見る | タイムラインのタブアイコンがアクティブ（強調）表示される |
| 2 | どの画面にいても | 「＋」ボタンをタップ | RecordFormPage（新規モード）へ遷移する |
| 3 | スマートフォン縦向き | BottomNav を見る | 5タブが均等に並び視認しやすい |

---

## Feature Components

### WeightChart

**ストーリー**
```
As おはぎの家族,
I want to see Ohagi's weight as an interactive line chart,
So that I can understand growth trends at a glance and inspect individual data points.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 記録が5件渡される | WeightChart がレンダリングされる | X軸に日付・Y軸に体重の折れ線グラフが表示される |
| 2 | period='1m' が指定される | WeightChart がレンダリングされる | 過去1ヶ月のデータのみが描画される |
| 3 | データ点をタップ | — | ツールチップに「日付 / 体重 kg」が表示される |
| 4 | 記録が1件 | WeightChart がレンダリングされる | 折れ線ではなく点のみが表示される（クラッシュしない）|

---

### PeriodFilter

**ストーリー**
```
As おはぎの家族,
I want to switch the graph time range with a single tap,
So that I can focus on recent growth or see the full history.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 初期表示 | PeriodFilter がレンダリングされる | 「全期間」ボタンがアクティブ表示される |
| 2 | 「1ヶ月」をタップ | — | onChange('1m') が呼ばれる |
| 3 | 別の期間に切り替える | — | 前の選択が非アクティブ、新しい選択がアクティブになる |

---

### TimelineCard

**ストーリー**
```
As おはぎの家族,
I want each timeline entry to show the key details and action buttons,
So that I can quickly review and manage any record.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 体重・日付・メモ・写真を持つ記録 | TimelineCard がレンダリングされる | 日付・体重・メモ冒頭50字・サムネイルが表示される |
| 2 | 写真なし記録 | TimelineCard がレンダリードされる | サムネイル欄はプレースホルダーまたは非表示になる |
| 3 | 「編集」ボタンをタップ | — | onEdit() コールバックが呼ばれる |
| 4 | 「削除」ボタンをタップ | — | onDelete() コールバックが呼ばれる |

---

### PhotoPicker

**ストーリー**
```
As おはぎの家族,
I want to select photos and have them automatically compressed before saving,
So that storage is used efficiently without any manual steps.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 写真選択ボタンをタップ | ファイルピッカーが開く | JPEG/PNG/WebP を選択できる |
| 2 | 3MBの画像を選択 | — | 2MB以内に自動圧縮される |
| 3 | 5枚選択済みの状態で6枚目を選択 | — | エラー「最大5枚まで添付できます」が表示される |
| 4 | 圧縮中 | — | スピナーが表示される |
| 5 | 圧縮完了 | — | サムネイルプレビューが表示され onPhotosSelected が呼ばれる |
| 6 | 圧縮失敗 | — | 「画像の処理に失敗しました」トーストが表示される |

---

### PhotoThumbnail

**ストーリー**
```
As おはぎの家族,
I want to see a small thumbnail of each photo,
So that I can quickly identify photos without loading full-size images.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 有効な photoId が渡される | サムネイルがレンダリングされる | IndexedDB から写真を取得して表示する |
| 2 | 写真読み込み中 | — | プレースホルダーが表示される |
| 3 | サムネイルをタップ | — | onClick() コールバックが呼ばれる |
| 4 | コンポーネントがアンマウントされる | — | ObjectURL が revoke されメモリが解放される |

---

### PhotoModal

**ストーリー**
```
As おはぎの家族,
I want to view a photo full-size with its record context,
So that I can appreciate the moment and optionally delete unwanted photos.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | photoId と record が渡される | モーダルが開く | 拡大写真・記録日・体重が表示される |
| 2 | 「閉じる」をタップ | — | onClose() が呼ばれモーダルが閉じる |
| 3 | 「削除」をタップ | — | 確認ダイアログが表示される |
| 4 | 削除を確定 | — | 写真が削除され onDelete() と onClose() が呼ばれる |
| 5 | モーダルがアンマウントされる | — | ObjectURL が revoke されメモリが解放される |

---

### WeightInput

**ストーリー**
```
As おはぎの家族,
I want a weight input that validates my entry inline,
So that I know immediately if I've made a mistake before saving.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 「3.45」を入力 | フィールドを離れる | エラーなし。onChange('3.45') が呼ばれる |
| 2 | 「0」を入力 | フィールドを離れる | 「0.01kg以上を入力してください」が表示される |
| 3 | 「abc」を入力 | フィールドを離れる | 「数値を入力してください」が表示される |
| 4 | 「100」を入力 | フィールドを離れる | 「99.99kg以下を入力してください」が表示される |
| 5 | error prop が渡される | レンダリングされる | エラーメッセージがフィールド下に赤字で表示される |

---

## UI Components

### ConfirmDialog

**ストーリー**
```
As おはぎの家族,
I want a confirmation prompt before any destructive action,
So that I don't accidentally delete records or photos.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | showConfirm が呼ばれる | — | ダイアログがオーバーレイで表示される |
| 2 | ダイアログが表示中 | 「削除する」をタップ | onConfirm() が呼ばれダイアログが閉じる |
| 3 | ダイアログが表示中 | 「キャンセル」をタップ | onCancel() が呼ばれダイアログが閉じる |
| 4 | ダイアログが表示中 | オーバーレイ外をタップ | ダイアログが閉じる（キャンセル扱い）|

---

### Toast

**ストーリー**
```
As おはぎの家族,
I want to see a brief notification after each action,
So that I know whether the operation succeeded or failed.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | showToast('保存しました', 'success') が呼ばれる | — | 緑色のトーストが画面下部に表示される |
| 2 | showToast('エラー', 'error') が呼ばれる | — | 赤色のトーストが表示される |
| 3 | トーストが表示される | 3秒が経過 | トーストが自動的に消える |

---

### EmptyState

**ストーリー**
```
As おはぎの家族,
I want to see a helpful message when there is no data,
So that I know what to do next rather than seeing a blank screen.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | message と actionLabel が渡される | EmptyState がレンダリングされる | メッセージとアクションボタンが表示される |
| 2 | アクションボタンをタップ | — | onAction() コールバックが呼ばれる |
| 3 | actionLabel が渡されない | EmptyState がレンダリングされる | メッセージのみ表示される（ボタンなし）|

---

### ErrorBoundary

**ストーリー**
```
As おはぎの家族,
I want the app to show a friendly error screen instead of crashing,
So that I am not left with a blank or broken page on unexpected errors.
```

**受け入れ基準**

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 子コンポーネントが Error をスロー | — | 「予期しないエラーが発生しました」画面が表示される（スタックトレースなし）|
| 2 | 本番環境でエラーが発生 | — | ユーザーにスタックトレース・内部パスが表示されない（SECURITY-15）|
| 3 | 「再読み込み」ボタンをタップ | — | ページがリロードされる |
