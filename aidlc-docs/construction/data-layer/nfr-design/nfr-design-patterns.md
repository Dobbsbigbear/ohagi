# NFR デザインパターン — Unit 1: データ層

---

## PATTERN-01: オフセットページネーションパターン（パフォーマンス）

### 目的
3,650件超の GrowthRecord を全件取得せず、ページ単位で遅延ロードする。

### 適用箇所
- `RecordService.getPaginated(page, pageSize)`
- `TimelinePage`（Unit 3）でのタイムライン表示

### 設計

```
RecordService
  ├── getAll(): Promise<GrowthRecord[]>        ← グラフ・期間フィルター用（全件必要）
  ├── getByPeriod(period): Promise<GrowthRecord[]> ← 期間絞り込み済み（数百件以内）
  └── getPaginated(page, pageSize=50)          ← タイムライン用ページネーション
        → { records: GrowthRecord[], total: number }
```

### Dexie.js 実装アプローチ

```typescript
// オフセットベース（シンプル・十分な性能）
db.records
  .orderBy('date')   // インデックスを使用
  .reverse()          // 新しい記録を先頭に
  .offset(page * pageSize)
  .limit(pageSize)
  .toArray()
```

### トレードオフ
- **採用理由**: offset/limit は Dexie.js で標準サポート。実装がシンプル。
- **制限**: 大量スキップ時に性能低下の可能性（〜50ページ=2,500件のオフセット）。
  ただし、おはぎの一生（3,650件）では実用上問題なし。
- **代替**: カーソルベース（`where('date').below(cursor)`）はさらに高速だが実装が複雑になるため不採用。

---

## PATTERN-02: ObjectURL 遅延ロード + Cleanup パターン（メモリ管理）

### 目的
写真 ArrayBuffer の ObjectURL を表示直前に生成し、不要になったら即座に解放してメモリリークを防ぐ。

### 適用箇所
- `PhotoThumbnail` コンポーネント（Unit 3）
- `PhotoModal` コンポーネント（Unit 3）

### 設計（Unit 1 のサービスが提供するインターフェース）

```typescript
// PhotoService.toObjectURL — ObjectURL を生成して返す
toObjectURL(photo: Photo): string {
  return URL.createObjectURL(new Blob([photo.data], { type: photo.mimeType }));
}

// 呼び出し元（コンポーネント）が責任を持つ cleanup パターン:
useEffect(() => {
  const url = PhotoService.toObjectURL(photo);
  setObjectUrl(url);
  return () => URL.revokeObjectURL(url);  // cleanup 必須
}, [photo.id]);
```

### Intersection Observer との連携（Unit 3 実装）

```
写真グリッド（PhotoGalleryPage）
  └── 各サムネイル（PhotoThumbnail）
        ├── ビューポート外: ObjectURL 未生成（プレースホルダー表示）
        ├── ビューポート内に入る: ObjectURL 生成 → 画像表示
        └── ビューポートから外れる: ObjectURL revoke → メモリ解放
```

**Unit 1 での責務**: `PhotoService.toObjectURL()` の提供のみ。Intersection Observer の実装は Unit 3。

---

## PATTERN-03: ストレージクォータ監視パターン（ストレージ管理）

### 目的
IndexedDB のストレージ使用量を監視し、逼迫時にユーザーへ警告する。

### 設計

```typescript
// StorageMonitor — 独立ユーティリティとして実装
async function checkStorageQuota(): Promise<StorageStatus> {
  if (!('storage' in navigator && 'estimate' in navigator.storage)) {
    return { available: false };
  }
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  const usageRatio = quota > 0 ? usage / quota : 0;
  return {
    available: true,
    usageBytes: usage,
    quotaBytes: quota,
    usageRatio,
    isWarning: usageRatio > 0.8,
  };
}
```

### 呼び出しタイミング

```
AppLayout の初回マウント時 → checkStorageQuota()
  ├── isWarning = true → useUIStore.showToast(警告メッセージ, "info")
  └── isWarning = false → 何もしない（静かに成功）
```

### 警告メッセージ
```
"ストレージの空きが少なくなっています（使用率: {XX}%）。
 古い記録や写真の削除をご検討ください。"
```

---

## PATTERN-04: サービス層エラーラッピングパターン（レジリエンス）

### 目的
IndexedDB 操作の低レベルエラーをユーザー向けの汎用メッセージに変換し、内部実装を隠蔽する（Security Baseline SECURITY-02 準拠）。

### 設計

```typescript
// 全サービスメソッドの共通パターン
async someOperation(...): Promise<T> {
  try {
    // Dexie.js 操作
    return await db.someTable.someMethod(...);
  } catch (error) {
    console.error('[ServiceName.someOperation]', error);  // ログは出す
    throw new ServiceError('データの操作に失敗しました');  // UI 向けメッセージ
  }
}

// ServiceError — ユーザー向けメッセージを持つ独自エラー型
class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceError';
  }
}
```

### ストアでの処理

```typescript
// useRecordStore の共通エラーハンドリングパターン
async someAction() {
  set({ isLoading: true });
  try {
    // ServiceError が来たらそのまま表示
    await RecordService.someMethod();
  } catch (error) {
    const message = error instanceof ServiceError
      ? error.message
      : 'データの操作に失敗しました';  // 予期しないエラーも汎用化
    useUIStore.getState().showToast(message, 'error');
  } finally {
    set({ isLoading: false });  // 必ず false に戻す (REL-04)
  }
}
```

---

## PATTERN-05: Input Validation ゲートパターン（セキュリティ）

### 目的
サービス層への入力を必ず検証済みの状態で受け取る。生のユーザー入力をそのままサービスに渡さない。

### 設計原則

```
[ユーザー入力] → [UI コンポーネント] → [validators] → [ストア] → [サービス] → [DB]
                                          ↑
                                    入力バリデーションは
                                    ここで一度だけ行う
```

### 適用箇所

| バリデーション | 関数 | 適用タイミング |
|-------------|------|-------------|
| 体重入力 | `validators.validateWeight` | `WeightInput.onChange` + `RecordFormPage.handleSubmit` |
| プロファイル入力 | `validators.validateProfile` | `ProfilePage.handleSubmit` |
| 写真形式 | MIMEタイプチェック | `PhotoPicker.onChange`（BR-02-6） |
| 写真枚数 | 枚数カウント | `PhotoPicker.onChange`（BR-02-1, 2） |

**Unit 1 の責務**: バリデーション関数の提供のみ。UI 側でのタイミング制御は Unit 2 が担う。

---

## PATTERN-06: Zustand Selector パターン（パフォーマンス最適化）

### 目的
ストアの全状態変化でなく、必要な状態変化のみでコンポーネントを再レンダリングさせる。

### 設計

```typescript
// アンチパターン（全状態変化で再レンダリング）
const store = useRecordStore();

// 推奨パターン（必要な状態のみ購読）
const records = useRecordStore(state => state.records);
const isLoading = useRecordStore(state => state.isLoading);
const filteredRecords = useRecordStore(state => 
  dateUtils.filterByPeriod(state.records, state.period)
);
```

### Unit 1 への影響
- ストアの state 設計に「セレクターで取り出しやすい粒度」を意識する
- `filteredRecords` のような派生状態は `zustand/middleware` の `computed` ではなくセレクター関数で実装
