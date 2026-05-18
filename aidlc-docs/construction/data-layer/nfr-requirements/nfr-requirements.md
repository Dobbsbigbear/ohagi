# NFR 要件定義 — Unit 1: データ層

## 想定データ規模

| 項目 | 想定値 | 根拠 |
|-----|-------|------|
| 記録件数 | 3,650件+ (10年・毎日) | ユーザー確認: 毎日記録・数千件超 |
| 最大写真数 | 〜18,250枚 (3,650件 × 5枚) | 実際は全記録に写真がつくわけではないが最大値として算出 |
| 最大写真ストレージ | 〜36GB (18,250枚 × 2MB) | 理論上の上限。実態はずっと少ない見込み |
| 期間フィルター後の最大件数 | 〜365件 (1年分) | グラフ・タイムラインの表示対象 |

---

## NFR-01: パフォーマンス要件

### クエリパフォーマンス

| 要件ID | 要件 | 目標値 | 対応方法 |
|-------|------|-------|---------|
| PERF-01 | 全件取得クエリ(`getAll`)の応答時間 | < 500ms（3,650件時） | Dexie.js の `toArray()` はインデックスを使用し高速 |
| PERF-02 | 期間フィルタークエリの応答時間 | < 200ms | `records.where('date').between()` インデックスクエリを使用 |
| PERF-03 | 写真 ID リスト取得の応答時間 | < 300ms（18,250件時） | `photos.toArray()` で ID と recordId のみ取得 |
| PERF-04 | 単件取得の応答時間 | < 50ms | 主キーアクセスは O(1) |

### ページネーション対応（追加要件）
大量データへの対応として、RecordService に以下を追加する：

```
RecordService.getPaginated(page: number, pageSize: number): Promise<{ records: GrowthRecord[], total: number }>
  - page: 0始まり
  - pageSize: デフォルト 50
  - total: 全件数（UI でのページ制御用）
```

**理由**: タイムライン表示で全 3,650 件を一度に DOM にレンダリングすると UI がフリーズするリスクがある（Unit 3 の仮想スクロール実装と連携）。

---

## NFR-02: ストレージ要件

### IndexedDB ストレージ制限

| 要件ID | 要件 | 対応方法 |
|-------|------|---------|
| STOR-01 | ストレージ使用量をユーザーに把握させる | `navigator.storage.estimate()` でクォータと使用量を取得 |
| STOR-02 | ストレージが少なくなった場合の警告 | 使用率 80% 超でトースト警告を表示 |
| STOR-03 | ブラウザのストレージクリア時のデータ消失リスクをユーザーに伝える | ProfilePage に「データはこのブラウザのみに保存されます」の注意文を表示 |

### ストレージ推定実装

```typescript
// ProfileService または AppLayout 初期化時に実行
async function checkStorageQuota(): Promise<void> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const { usage, quota } = await navigator.storage.estimate();
    const usageRatio = (usage ?? 0) / (quota ?? 1);
    if (usageRatio > 0.8) {
      useUIStore.getState().showToast(
        'ストレージの空きが少なくなっています。古い記録や写真の削除をご検討ください。',
        'info'
      );
    }
  }
}
```

---

## NFR-03: メモリ管理要件

### ObjectURL ライフサイクル

| 要件ID | 要件 | 実装方法 |
|-------|------|---------|
| MEM-01 | コンポーネントのアンマウント時に ObjectURL を必ず解放 | `useEffect` の cleanup 関数で `URL.revokeObjectURL` を呼ぶ |
| MEM-02 | 写真削除時に ObjectURL を解放 | `PhotoService.delete` 呼び出し前に revoke |
| MEM-03 | 同時に保持する ObjectURL の最大数を制限 | 写真一覧ページはビューポート内の写真のみ ObjectURL を生成（遅延ロード） |
| MEM-04 | タブ切り替え時の不要な ObjectURL を解放 | React Router の画面遷移時に前画面のコンポーネントがアンマウントされ cleanup が実行される |

### メモリ使用量の見積もり

```
最悪ケース（全写真を同時に ObjectURL 化）:
  18,250枚 × 2MB = 36GB → ブラウザがクラッシュ

現実的な実装（遅延ロード・ページネーション）:
  表示中のサムネイル分のみ保持: 〜30枚 × 2MB = 60MB → 許容範囲
```

**対策**: PhotoGalleryPage はページネーション（50枚ずつ）または Intersection Observer による遅延ロードを実装すること（Unit 3 で対応）。

---

## NFR-04: 信頼性・エラーハンドリング要件

| 要件ID | 要件 | 実装方法 |
|-------|------|---------|
| REL-01 | IndexedDB 書き込みエラーを全てキャッチしてユーザーに通知 | 全サービスメソッドに try/catch、エラー時は showToast("error") |
| REL-02 | IndexedDB が利用不可の場合（プライベートブラウジング等）の検出 | OhagiDatabase の open() エラーをキャッチして EmptyState で警告表示 |
| REL-03 | browser-image-compression の失敗を個別にハンドリング | 圧縮失敗の写真はスキップし、他の写真の保存を継続 |
| REL-04 | ストアの isLoading 状態は必ず finally で false に戻す | try/catch/finally パターンを全非同期アクションに適用 |

---

## NFR-05: セキュリティ要件（Security Baseline 準拠）

Security Baseline 拡張機能が有効。以下のルールが Unit 1 に適用される：

| ルールID | 内容 | Unit 1 での実装 |
|---------|------|--------------|
| SECURITY-01 | 入力サニタイズ | validators で全入力を検証してからサービスに渡す |
| SECURITY-02 | エラーメッセージに内部情報を含めない | サービス層のエラーを汎用メッセージに変換（BR-07-1） |
| SECURITY-03 | データ最小化 | 必要なフィールドのみ保存（パスワード等の機密情報は保存しない） |
| SECURITY-04 | XSS 対策 | ArrayBuffer は ObjectURL 経由のみ表示。innerHTML への注入禁止 |
| SECURITY-15 | 本番環境でのスタックトレース非表示 | console.error はするが UI にスタックトレースを表示しない |

---

## NFR-06: テスト品質要件（PBT 全適用）

Property-Based Testing 拡張機能が有効（全適用）。以下プロパティを実装する：

| ユーティリティ/サービス | PBT プロパティ（fast-check） |
|---------------------|---------------------------|
| `validators.validateWeight` | 有効範囲内の任意の数値 → null / 範囲外 → エラー文字列 |
| `validators.validateProfile` | 空白のみ名前 → エラー / 非空白名前(1-50文字) → 空エラー |
| `dateUtils.filterByPeriod` | "all" → 全件返却 / 期間外 → フィルター除外 |
| `imageCompressor.compressImage` | 任意の有効画像 → sizeBytes ≤ 2,097,152 |
| `RecordService.create + getAll` | 作成した記録は必ず取得できる（ラウンドトリッププロパティ） |

---

## NFR-07: 保守性要件

| 要件ID | 要件 |
|-------|------|
| MAINT-01 | 全サービスメソッドに TypeScript の戻り値型を明示する |
| MAINT-02 | Dexie.js のスキーマバージョンを定数で管理し、変更履歴をコメントで残す |
| MAINT-03 | ストアのアクションは単一責任原則に従い、1アクション1操作とする |
| MAINT-04 | ユーティリティ関数は純粋関数（副作用なし）として実装する |
