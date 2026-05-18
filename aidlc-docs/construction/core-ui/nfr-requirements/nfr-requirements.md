# NFR 要件定義 — Unit 2: コアUI

## 継承要件（Unit 1 からの引き継ぎ）

Unit 1 で確立された以下の要件は Unit 2 でも全て適用される：
- PERF-01〜04: サービス層クエリパフォーマンス
- STOR-01〜03: ストレージ警告・管理
- MEM-01〜04: ObjectURL ライフサイクル管理
- REL-01〜04: try/catch/finally・エラーハンドリング
- SECURITY-01〜15: Security Baseline 全ルール
- NFR-07 MAINT-01〜04: 保守性要件

---

## UI-01: レンダリングパフォーマンス要件

| 要件ID | 要件 | 目標値 | 対応方法 |
|-------|------|-------|---------|
| UI-PERF-01 | 画面遷移（React Router）の応答時間 | < 100ms | クライアントサイドルーティング、コード分割なし（規模が小さいため） |
| UI-PERF-02 | RecordFormPage の初期表示（編集モード）| < 500ms | 既存写真の取得 + ObjectURL 生成を含む想定 |
| UI-PERF-03 | 写真サムネイルプレビュー生成 | < 200ms/枚 | URL.createObjectURL は同期的に即時返却 |
| UI-PERF-04 | 写真圧縮（compressImage）の実行 | < 3000ms/枚 | useWebWorker=true でメインスレッドをブロックしない |

### UIブロッキング防止

- 写真圧縮（compressImage）は保存ボタン押下後に実行し、isSubmitting=true でボタンを無効化
- 圧縮中は LoadingSpinner を表示してユーザーに処理中を伝える
- メインスレッドをブロックする同期処理を禁止（useWebWorker=true が保証）

---

## UI-02: モバイルファースト要件

| 要件ID | 要件 | 対応方法 |
|-------|------|---------|
| UI-MOB-01 | 最小対応画面幅 375px（iPhone SE 相当） | Tailwind のデフォルトブレークポイント使用 |
| UI-MOB-02 | タッチターゲットサイズ 44px × 44px 以上 | BottomNav タブ・ボタンに `min-h-[44px] min-w-[44px]` 適用 |
| UI-MOB-03 | BottomNav のセーフエリア対応 | `pb-safe`（`env(safe-area-inset-bottom)`）で iPhone ノッチ対応 |
| UI-MOB-04 | フォーム入力時にズームしない | `font-size: 16px` 以上を input に適用（iOS Safari のズーム防止） |
| UI-MOB-05 | カメラ/ギャラリー選択 | `<input capture="environment">` でモバイルのネイティブカメラを呼び出せる |

---

## UI-03: アクセシビリティ要件

| 要件ID | 要件 | 対応方法 |
|-------|------|---------|
| UI-A11Y-01 | セマンティック HTML を使用する | `<main>`, `<nav>`, `<button>`, `<form>`, `<label>` 等を適切に使用 |
| UI-A11Y-02 | 画像に alt テキストを設定する | プロフィール写真・サムネイルに `alt` 属性を付与 |
| UI-A11Y-03 | フォームの label と input を関連付ける | `<label htmlFor>` または `aria-label` を全フォーム要素に設定 |
| UI-A11Y-04 | エラーメッセージを `aria-describedby` で input に関連付ける | WeightInput のエラー表示に適用 |
| UI-A11Y-05 | ダイアログ（ConfirmDialog）に `role="dialog"` を設定する | モーダルフォーカストラップと `aria-modal` を実装 |

---

## UI-04: 信頼性・エラー境界

| 要件ID | 要件 | 対応方法 |
|-------|------|---------|
| UI-REL-01 | ErrorBoundary でアプリ全体をラップ | main.tsx に ErrorBoundary を配置。子コンポーネントの例外でアプリがクラッシュしない |
| UI-REL-02 | 編集モードで不正 ID が来た場合のリカバリー | RecordService.getById が undefined → `navigate('/', { replace: true })` |
| UI-REL-03 | ネットワーク不要（全処理 IndexedDB 完結） | PWA・オフライン対応不要（Unit 1 NFR 確認済み） |
| UI-REL-04 | フォーム送信中の多重サブミット防止 | isSubmitting=true の間、保存ボタンを disabled にする |

---

## UI-05: セキュリティ要件（Security Baseline 追加適用）

Unit 1 の SECURITY-01〜15 に加えて、UI 層で追加適用：

| ルールID | 内容 | Unit 2 での実装 |
|---------|------|--------------|
| SECURITY-04 | XSS 対策 | React の JSX は自動エスケープ。`dangerouslySetInnerHTML` 使用禁止 |
| SECURITY-07 | ファイルアップロードバリデーション | `accept="image/*"` でファイル種別を制限（OS レベル） |
| SECURITY-02 | エラーメッセージの情報漏洩防止 | ServiceError のメッセージはそのまま表示可。内部スタックトレース非表示 |

---

## UI-06: テスト要件（PBT + Testing Library）

Property-Based Testing 拡張機能（全適用）と Testing Library を組み合わせ：

| テスト対象 | テスト種別 | 内容 |
|----------|----------|------|
| RecordFormPage | Integration Test | 体重空 → 保存ブロック / 正常値 → addRecord 呼び出し確認 |
| RecordFormPage（編集） | Integration Test | id パラメータ付きでマウント → 既存データがフォームに反映される |
| BottomNav | Unit Test | 各パスで対応タブがアクティブになる |
| PhotoPicker | Unit Test | 5枚選択後に追加ボタンが非表示になる / ×ボタンでファイルが除去される |
| WeightInput | Unit Test | エラー props が渡ると赤枠・エラーメッセージが表示される |
| ProfilePage | Integration Test | 保存後 saveProfile が呼ばれる |
| Toast | Unit Test | toast.type に応じたスタイルが適用される |
| ConfirmDialog | Unit Test | 「確認」ボタン押下で onConfirm が実行される |

**PBT プロパティ**（fast-check）:

| コンポーネント | PBT プロパティ |
|-------------|-------------|
| WeightInput | fc.float(0.01, 98.99) → エラー表示なし / fc.float(-∞, 0) → エラー表示あり |
| PhotoPicker | fc.integer(0, 5) 枚追加後、合計が 5 を超えない |

---

## UI-07: 保守性要件

| 要件ID | 要件 |
|-------|------|
| UI-MAINT-01 | 全 React コンポーネントは名前付き関数でエクスポートする（デバッグ時の表示名確保） |
| UI-MAINT-02 | Controlled Component パターンを使用（uncontrolled refs の使用は `<input type="file">` のみ） |
| UI-MAINT-03 | コンポーネントのファイルは1ファイル1コンポーネント（テスト・Storybook 対応） |
| UI-MAINT-04 | useEffect の依存配列を正確に記述する（ESLint exhaustive-deps ルール準拠） |
