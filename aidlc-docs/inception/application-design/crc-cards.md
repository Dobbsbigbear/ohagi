# CRCカード（Class-Responsibility-Collaborator）

---

## データモデル

### GrowthRecord

| 責務（Responsibility） | 協力者（Collaborator） |
|----------------------|----------------------|
| 体重記録データ（date, weightKg, notes）を保持する | Photo（1対多） |
| 記録日時・作成日時・更新日時を管理する | — |

---

### Photo

| 責務 | 協力者 |
|------|--------|
| 写真バイナリデータ（ArrayBuffer）を保持する | GrowthRecord（多対1） |
| MIMEタイプとファイルサイズを管理する | — |

---

### Profile

| 責務 | 協力者 |
|------|--------|
| おはぎの名前・生年月日を保持する | — |
| 単一レコード（id=1）として管理される | — |

---

## データベース層

### OhagiDatabase（Dexie.js）

| 責務 | 協力者 |
|------|--------|
| IndexedDB の接続・スキーマ定義・バージョン管理を行う | GrowthRecord, Photo, Profile |
| テーブル（records, photos, profile）を公開する | RecordService, PhotoService, ProfileService |
| シングルトンインスタンスとして提供する | — |

---

## サービス層

### RecordService

| 責務 | 協力者 |
|------|--------|
| GrowthRecord の CRUD 操作を提供する | OhagiDatabase |
| 日付降順の全件取得・期間フィルター取得を提供する | GrowthRecord |
| 記録削除時に関連写真の削除を PhotoService に依頼する | PhotoService |

---

### PhotoService

| 責務 | 協力者 |
|------|--------|
| Photo バイナリデータの CRUD 操作を提供する | OhagiDatabase |
| ArrayBuffer を ObjectURL に変換して表示用 URL を提供する | — |
| ObjectURL の revoke（メモリ解放）を管理する | — |
| 記録IDに紐付く全写真の一括削除を提供する | OhagiDatabase |

---

### ProfileService

| 責務 | 協力者 |
|------|--------|
| プロファイル（id=1）の取得・上書き保存を提供する | OhagiDatabase |

---

## ストア層（Zustand）

### useRecordStore

| 責務 | 協力者 |
|------|--------|
| 記録リストのグローバル状態を管理する | RecordService, PhotoService |
| 期間フィルターの状態を管理する | — |
| 非同期 CRUD アクションを提供し、DB 操作後に状態を更新する | useUIStore（エラー時） |

---

### useProfileStore

| 責務 | 協力者 |
|------|--------|
| プロファイルのグローバル状態を管理する | ProfileService |
| 非同期取得・保存アクションを提供する | — |

---

### useUIStore

| 責務 | 協力者 |
|------|--------|
| トースト通知の表示・自動非表示を管理する | Toast コンポーネント |
| 確認ダイアログの表示・コールバック管理を行う | ConfirmDialog コンポーネント |
| 写真モーダルの開閉状態（activePhotoId）を管理する | PhotoModal コンポーネント |

---

## ページコンポーネント

### HomePage

| 責務 | 協力者 |
|------|--------|
| 最新体重・最新写真・プロファイル情報をホーム画面に表示する | useRecordStore, useProfileStore |
| 記録が0件の場合は EmptyState を表示する | EmptyState |
| 記録追加ボタンから RecordFormPage へ誘導する | React Router |

---

### RecordFormPage

| 責務 | 協力者 |
|------|--------|
| 体重・日付・メモの入力フォームを提供する（新規・編集共用） | WeightInput, DateTimePicker |
| 入力値をバリデーションして IndexedDB に保存する | validators, useRecordStore |
| 写真の選択・圧縮・プレビュー・保存を制御する | PhotoPicker, PhotoService |
| 保存成功後にタイムライン画面へ遷移し、トーストを表示する | useUIStore, React Router |

---

### TimelinePage

| 責務 | 協力者 |
|------|--------|
| 全記録を新しい順にタイムライン形式で表示する | useRecordStore, TimelineCard |
| 記録の編集・削除操作を起点として提供する | useUIStore, React Router |
| 記録が0件の場合は EmptyState を表示する | EmptyState |

---

### GraphPage

| 責務 | 協力者 |
|------|--------|
| 体重推移の折れ線グラフを表示する | useRecordStore, WeightChart |
| 期間フィルターの切り替えを提供する | PeriodFilter |
| 記録が2件未満の場合は EmptyState を表示する | EmptyState |

---

### PhotoGalleryPage

| 責務 | 協力者 |
|------|--------|
| 全記録の写真をグリッドサムネイルで一覧表示する | PhotoService, PhotoThumbnail |
| 写真タップで拡大モーダルを開く | useUIStore, PhotoModal |
| 写真が0件の場合は EmptyState を表示する | EmptyState |

---

### ProfilePage

| 責務 | 協力者 |
|------|--------|
| おはぎの名前・生年月日の入力フォームを提供する | useProfileStore |
| 入力値をバリデーションして保存し、保存後にトーストを表示する | validators, useUIStore |

---

## フィーチャーコンポーネント

### WeightChart

| 責務 | 協力者 |
|------|--------|
| records と period を受け取り、Recharts で折れ線グラフを描画する | Recharts（外部ライブラリ） |
| 期間フィルターに応じてデータをフィルタリングする | dateUtils.filterByPeriod |
| データ点タップ時にツールチップ（日付・体重）を表示する | — |

---

### PhotoPicker

| 責務 | 協力者 |
|------|--------|
| ファイル選択またはカメラ撮影で写真を受け付ける | — |
| 各写真を 2MB 以内に自動圧縮してプレビュー表示する | imageCompressor |
| 最大枚数（5枚）超過時にエラーを表示する | useUIStore |
| 圧縮済みファイルを親コンポーネントに通知する | RecordFormPage |

---

### PhotoModal

| 責務 | 協力者 |
|------|--------|
| 指定 photoId の写真を拡大表示する | PhotoService |
| 関連する記録日・体重を表示する | GrowthRecord |
| 削除確認ダイアログを経て写真を削除する | useUIStore, ConfirmDialog |
| アンマウント時に ObjectURL を revoke してメモリを解放する | PhotoService |

---

## ユーティリティ

### imageCompressor

| 責務 | 協力者 |
|------|--------|
| browser-image-compression を使い、画像を 2MB 以内に圧縮する | browser-image-compression（外部ライブラリ）|
| 圧縮失敗時は Error をスローして呼び出し元にエラーハンドリングを委ねる | — |

---

### validators

| 責務 | 協力者 |
|------|--------|
| 体重値（0.01〜99.99、数値、小数点2桁まで）のバリデーションを行う | — |
| プロファイルデータ（名前必須、生年月日形式）のバリデーションを行う | — |
| バリデーション失敗時はエラーメッセージ文字列を返す | — |

---

### ErrorBoundary

| 責務 | 協力者 |
|------|--------|
| React レンダリングエラーをキャッチしてアプリクラッシュを防ぐ | — |
| 本番環境ではスタックトレースを非表示にし、汎用メッセージのみ表示する（SECURITY-15）| — |
| 開発環境ではエラー詳細をコンソールに出力する | — |
