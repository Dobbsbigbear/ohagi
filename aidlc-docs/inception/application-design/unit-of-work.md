# ユニット定義書 (Units of Work)

## プロジェクト概要
- **プロジェクト**: おはぎ成長記録アプリ
- **アーキテクチャ**: React SPA（シングルページアプリケーション）
- **タイプ**: グリーンフィールド / フロントエンドのみ
- **ユニット数**: 3

---

## ユニット一覧

| ユニット | 名称 | 優先度 | 開発順序 |
|---------|------|-------|--------|
| Unit 1 | データ層 (Data Layer) | 最高 | 1番目 |
| Unit 2 | コアUI (Core UI) | 高 | 2番目 |
| Unit 3 | 可視化 (Visualization) | 中 | 3番目 |

---

## Unit 1: データ層 (Data Layer)

### 目的
アプリケーションのデータ永続化基盤を構築する。IndexedDB（Dexie.js）、サービス層、Zustandストア、およびユーティリティをカバーする。コアUIと可視化の両ユニットが依存する基盤レイヤー。

### 責務
- IndexedDB スキーマ定義と初期化
- CRUD操作の抽象化（サービスクラス）
- グローバル状態管理（Zustandストア）
- 画像圧縮処理
- バリデーションロジック
- 日付操作ユーティリティ

### 含まれるファイル

#### データベース
| ファイル | 説明 |
|---------|------|
| `client/src/db/database.ts` | OhagiDatabase（Dexie.js継承）、3テーブル定義 |

#### 型定義
| ファイル | 説明 |
|---------|------|
| `client/src/types/index.ts` | GrowthRecord, Photo, Profile インターフェース定義 |

#### サービス
| ファイル | クラス | 主要メソッド |
|---------|-------|------------|
| `client/src/services/RecordService.ts` | RecordService | getAll, getById, getByPeriod, create, update, delete |
| `client/src/services/PhotoService.ts` | PhotoService | getByRecordId, getById, getAllPhotoIds, create, delete, deleteByRecordId, toObjectURL |
| `client/src/services/ProfileService.ts` | ProfileService | get, save |

#### ストア
| ファイル | ストア名 | 状態 |
|---------|--------|-----|
| `client/src/stores/useRecordStore.ts` | useRecordStore | records[], isLoading, period |
| `client/src/stores/useProfileStore.ts` | useProfileStore | profile, isLoading |
| `client/src/stores/useUIStore.ts` | useUIStore | toast, confirmDialog, activePhotoId |

#### ユーティリティ
| ファイル | 関数 |
|---------|------|
| `client/src/utils/imageCompressor.ts` | compressImage(file): File（maxSizeMB=2, useWebWorker=true） |
| `client/src/utils/validators.ts` | validateWeight, validateProfile |
| `client/src/utils/dateUtils.ts` | formatDate, formatDateTime, filterByPeriod |

### 受け入れ基準
- GrowthRecord の CRUD が IndexedDB に正常に保存・取得できる
- 写真が 2MB 以内に自動圧縮される
- 各サービスメソッドが Dexie.js テーブル操作を正しく行う
- Zustand ストアが状態変更を正しく管理する
- バリデーション関数が不正入力を拒否する

### テスト要件
- `RecordService` の全メソッドに対して Vitest 単体テスト
- `PhotoService` の CRUD と ObjectURL 管理に対して Vitest 単体テスト
- `imageCompressor` に対して fast-check プロパティベーステスト（任意サイズ → 2MB以下）
- `validators` に対して fast-check プロパティベーステスト
- `dateUtils` に対して fast-check プロパティベーステスト

---

## Unit 2: コアUI (Core UI)

### 目的
アプリケーションの骨格となるレイアウト・ナビゲーション・フォーム画面を構築する。Unit 1（データ層）に依存し、Unit 3（可視化）から独立している。

### 責務
- アプリケーションルーティング設定
- 共通レイアウト（AppLayout、BottomNav）
- ホーム画面（最新体重・写真サマリー）
- 記録フォーム（体重入力・写真添付・保存）
- プロファイル編集画面
- 共通UIコンポーネント（Toast, ConfirmDialog, EmptyState, LoadingSpinner）

### 含まれるファイル

#### エントリーポイント・設定
| ファイル | 説明 |
|---------|------|
| `client/index.html` | HTMLエントリーポイント |
| `client/src/main.tsx` | ReactDOM.createRoot、ErrorBoundaryラップ |
| `client/src/App.tsx` | React Router v6 ルーティング設定 |
| `client/vite.config.ts` | Vite設定 |
| `client/tailwind.config.ts` | Tailwind CSS設定 |
| `client/tsconfig.json` | TypeScript設定 |
| `client/package.json` | 依存関係定義 |

#### レイアウトコンポーネント
| ファイル | コンポーネント | 説明 |
|---------|------------|------|
| `client/src/components/layout/AppLayout.tsx` | AppLayout | 全ページ共通ラッパー、Toast/ConfirmDialog レンダリング |
| `client/src/components/layout/BottomNav.tsx` | BottomNav | 5タブ（ホーム/記録/グラフ/タイムライン/写真）、アクティブ表示 |

#### ページ
| ファイル | ページ | 説明 |
|---------|------|------|
| `client/src/pages/HomePage.tsx` | HomePage | 最新体重・直近写真・記録ボタン |
| `client/src/pages/RecordFormPage.tsx` | RecordFormPage | 体重入力フォーム・写真添付（新規/編集両対応） |
| `client/src/pages/ProfilePage.tsx` | ProfilePage | おはぎのプロファイル編集（名前・生年月日） |

#### 機能コンポーネント
| ファイル | コンポーネント | 説明 |
|---------|------------|------|
| `client/src/components/features/WeightInput.tsx` | WeightInput | 体重入力フィールド・バリデーションエラー表示 |
| `client/src/components/features/PhotoPicker.tsx` | PhotoPicker | 写真選択・圧縮・サムネイルプレビュー（最大5枚） |

#### 共通UIコンポーネント
| ファイル | コンポーネント | 説明 |
|---------|------------|------|
| `client/src/components/ui/Toast.tsx` | Toast | 成功/エラー/情報トースト通知 |
| `client/src/components/ui/ConfirmDialog.tsx` | ConfirmDialog | 削除確認ダイアログ |
| `client/src/components/ui/EmptyState.tsx` | EmptyState | データなし表示（アイコン+メッセージ+アクションボタン） |
| `client/src/components/ui/LoadingSpinner.tsx` | LoadingSpinner | ローディングインジケーター |

### 受け入れ基準
- React Router v6 で6ルートが正常に動作する
- BottomNav が現在のパスに応じてアクティブタブを表示する
- 体重記録フォームが空・不正値を拒否し、正常値を IndexedDB に保存する
- 写真が5枚まで添付・プレビューできる
- Toast と ConfirmDialog が useUIStore と連携して表示される
- モバイル画面幅（375px〜）でレイアウトが崩れない

### テスト要件
- `RecordFormPage` の送信フローに対して Vitest + Testing Library テスト
- `BottomNav` のルート反映に対して Vitest + Testing Library テスト
- `PhotoPicker` の圧縮トリガーに対して Vitest + Testing Library テスト

---

## Unit 3: 可視化 (Visualization)

### 目的
体重グラフ、タイムライン、写真一覧という3つの可視化・閲覧機能を構築する。Unit 1（データ層）に依存し、Unit 2（コアUI）の共通コンポーネントを利用する。

### 責務
- 体重グラフ表示（折れ線グラフ・期間フィルター）
- タイムライン表示（記録一覧・編集/削除操作）
- 写真一覧表示（グリッドサムネイル・モーダル閲覧・削除）

### 含まれるファイル

#### ページ
| ファイル | ページ | 説明 |
|---------|------|------|
| `client/src/pages/GraphPage.tsx` | GraphPage | WeightChart表示・期間フィルター制御 |
| `client/src/pages/TimelinePage.tsx` | TimelinePage | 記録カード一覧・編集/削除ボタン |
| `client/src/pages/PhotoGalleryPage.tsx` | PhotoGalleryPage | 写真グリッド・PhotoModal制御 |

#### 機能コンポーネント
| ファイル | コンポーネント | 説明 |
|---------|------------|------|
| `client/src/components/features/WeightChart.tsx` | WeightChart | Recharts折れ線グラフ・ツールチップ・期間フィルター（全期間/6ヶ月/3ヶ月/1ヶ月） |
| `client/src/components/features/PhotoModal.tsx` | PhotoModal | 拡大写真表示・記録情報・削除ボタン |
| `client/src/components/features/PhotoThumbnail.tsx` | PhotoThumbnail | ObjectURL変換・サムネイル表示・クリックハンドラー |

### 受け入れ基準
- 記録が2件以上ある場合に折れ線グラフが正常に描画される
- 記録が2件未満の場合に EmptyState が表示される
- 期間フィルター変更でグラフが再描画される
- データ点タップでツールチップ（日付・体重）が表示される
- タイムラインから記録を削除すると IndexedDB から削除され、一覧が更新される
- 写真削除後に ObjectURL が revoke される
- 写真一覧がグリッドレイアウト（3列）で表示される

### テスト要件
- `WeightChart` の期間フィルター適用に対して Vitest + Testing Library テスト
- `PhotoThumbnail` の ObjectURL ライフサイクルに対して Vitest + Testing Library テスト
- `TimelinePage` の削除フローに対して Vitest + Testing Library テスト

---

## コード組織方針（グリーンフィールド）

**原則**: クライアントサイドとサーバーサイドのコードはトップレベルディレクトリで分離する。

```
aidlc-tutorial/
├── client/                  # クライアントサイド（React SPA）← 全アプリコードはここ
│   ├── src/
│   │   ├── db/              # Unit 1: データベース
│   │   ├── types/           # Unit 1: 型定義
│   │   ├── services/        # Unit 1: サービス層
│   │   ├── stores/          # Unit 1: Zustandストア
│   │   ├── utils/           # Unit 1: ユーティリティ
│   │   ├── components/
│   │   │   ├── layout/      # Unit 2: レイアウト
│   │   │   ├── features/    # Unit 2, 3: 機能コンポーネント
│   │   │   └── ui/          # Unit 2: 共通UI
│   │   ├── pages/           # Unit 2, 3: ページ
│   │   ├── App.tsx          # Unit 2: ルーティング
│   │   └── main.tsx         # Unit 2: エントリーポイント
│   ├── index.html           # Unit 2
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── server/                  # サーバーサイド（将来のバックエンド・現時点はプレースホルダー）
│   └── .gitkeep
└── aidlc-docs/              # ドキュメント（アプリコードではない）
```
