# コンポーネント定義

## 設計概要

```
src/
├── pages/          # ルートに対応するページコンポーネント
├── components/
│   ├── layout/     # レイアウト・ナビゲーション
│   ├── features/   # 機能固有コンポーネント
│   └── ui/         # 汎用UIコンポーネント
├── services/       # IndexedDB サービス層
├── stores/         # Zustand ストア
└── utils/          # ユーティリティ関数
```

---

## Pages（ルートページ）

### HomePage
- **パス**: `/`
- **責務**: おはぎの最新状態（最新体重・最新写真・プロファイル）をホーム画面に表示する
- **対応US**: US-01
- **表示データ**: プロファイル情報、最新記録の体重・日付・写真

### RecordFormPage
- **パス**: `/records/new`、`/records/:id/edit`
- **責務**: 体重記録の新規追加・既存編集フォームを提供する
- **対応US**: US-02, US-03, US-07
- **モード**: `mode: 'create' | 'edit'`

### TimelinePage
- **パス**: `/timeline`
- **責務**: 全記録を新しい順にタイムライン表示する
- **対応US**: US-05, US-08

### GraphPage
- **パス**: `/graph`
- **責務**: 体重推移を折れ線グラフで表示する（期間フィルター付き）
- **対応US**: US-04

### PhotoGalleryPage
- **パス**: `/photos`
- **責務**: 全記録の写真をグリッドサムネイルで一覧表示する
- **対応US**: US-06, US-09

### ProfilePage
- **パス**: `/profile`
- **責務**: おはぎの基本情報（名前・生年月日）を表示・編集する
- **対応US**: US-10

---

## Layout Components（レイアウト）

### AppLayout
- **責務**: 全ページ共通のラッパーレイアウト。BottomNav を内包し、ページコンテンツを表示する
- **子コンポーネント**: BottomNav、`<Outlet />`

### BottomNav
- **責務**: モバイル向けボトムナビゲーション（5タブ: ホーム・タイムライン・記録追加・グラフ・写真）
- **ハイライト**: 現在のルートに合わせてアクティブタブを強調表示する

---

## Feature Components（機能コンポーネント）

### WeightChart
- **責務**: Recharts の LineChart をラップし、体重推移グラフを描画する
- **Props**: `records: GrowthRecord[]`、`period: PeriodFilter`
- **表示**: X軸=日付、Y軸=体重(kg)、ツールチップ表示

### PeriodFilter
- **責務**: グラフの表示期間を切り替えるフィルターボタン群
- **Props**: `value: PeriodFilter`、`onChange: (period) => void`
- **選択肢**: 1ヶ月・3ヶ月・6ヶ月・全期間

### TimelineCard
- **責務**: タイムラインの1エントリ（日付・体重・サムネイル・メモ冒頭）を表示するカード
- **Props**: `record: GrowthRecord`、`onEdit: () => void`、`onDelete: () => void`

### PhotoPicker
- **責務**: 記録フォーム内で写真を選択し、2MB以内に圧縮してプレビュー表示する
- **Props**: `onPhotosSelected: (files: CompressedPhoto[]) => void`
- **制約**: 最大5枚、JPEG/PNG/WebP、圧縮後2MB以内

### PhotoThumbnail
- **責務**: IndexedDB から取得した写真データをObjectURL変換してサムネイル表示する
- **Props**: `photoId: number`、`onClick: () => void`

### PhotoModal
- **責務**: 写真を拡大表示するモーダル。記録日・体重・削除ボタンを含む
- **Props**: `photoId: number`、`record: GrowthRecord`、`onDelete: () => void`、`onClose: () => void`

### WeightInput
- **責務**: 体重入力フィールド。0.01〜99.99kgのバリデーションを内蔵する
- **Props**: `value: string`、`onChange: (value: string) => void`、`error?: string`

---

## UI Components（汎用UI）

### ConfirmDialog
- **責務**: 削除操作の確認ダイアログを表示する
- **Props**: `message: string`、`onConfirm: () => void`、`onCancel: () => void`

### Toast
- **責務**: 操作結果（成功・エラー）の一時通知を画面端に表示する
- **Props**: `message: string`、`type: 'success' | 'error'`

### EmptyState
- **責務**: データが0件のとき、案内メッセージとアクションボタンを表示する
- **Props**: `message: string`、`actionLabel?: string`、`onAction?: () => void`

### LoadingSpinner
- **責務**: 非同期処理中のローディングインジケーターを表示する

### ErrorBoundary
- **責務**: React レンダリングエラーをキャッチし、汎用エラー画面を表示する（SECURITY-15対応）
- **仕様**: スタックトレースを本番環境でユーザーに見せない
