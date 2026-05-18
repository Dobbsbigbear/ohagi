# Code Summary — Unit 3: 可視化

## 生成ファイル一覧

### アプリケーションコード（編集）
| ファイル | 内容 |
|---------|------|
| `client/src/utils/dateUtils.ts` | `formatXAxisDate(dateStr, period)` を追加 |
| `client/src/pages/GraphPage.tsx` | プレースホルダー → 完全実装 |
| `client/src/pages/TimelinePage.tsx` | プレースホルダー → 完全実装 |
| `client/src/pages/PhotoGalleryPage.tsx` | プレースホルダー → 完全実装 |

### アプリケーションコード（新規作成）
| ファイル | 内容 |
|---------|------|
| `client/src/components/features/WeightChart.tsx` | Recharts 折れ線グラフ（純粋プレゼンテーショナル） |
| `client/src/components/features/PhotoThumbnail.tsx` | ObjectURL 遅延ロード + cleanup |
| `client/src/components/features/PhotoModal.tsx` | 写真拡大・記録表示・削除フロー |

### テストコード（編集）
| ファイル | 内容 |
|---------|------|
| `client/src/utils/__tests__/dateUtils.test.ts` | `formatXAxisDate` テスト追加（4形式 + PBT） |

### テストコード（新規作成）
| ファイル | 内容 |
|---------|------|
| `client/src/components/features/__tests__/WeightChart.test.tsx` | Recharts モック・2件以上で表示・PBT |
| `client/src/components/features/__tests__/PhotoThumbnail.test.tsx` | PATTERN-02 cleanup 検証 |
| `client/src/components/features/__tests__/PhotoModal.test.tsx` | 削除フロー順序・Escape キー・cleanup |
| `client/src/pages/__tests__/GraphPage.test.tsx` | EmptyState 2パターン・期間フィルター・PBT |
| `client/src/pages/__tests__/TimelinePage.test.tsx` | 空状態・削除整合性・ページネーション |
| `client/src/pages/__tests__/PhotoGalleryPage.test.tsx` | onDeleted コールバック・id 降順ソート |

## 適用パターン

| パターン | 適用ファイル |
|---------|------------|
| PATTERN-01（オフセットページネーション） | TimelinePage |
| PATTERN-02（ObjectURL 遅延ロード + cleanup） | PhotoThumbnail |
| PATTERN-06（Zustand Selector） | GraphPage（selectFilteredRecords） |
| PATTERN-12（チャートデータメモ化） | WeightChart（useMemo） |
| PATTERN-13（Recharts テストモック） | WeightChart.test, GraphPage.test |
| PATTERN-14（PhotoModal ObjectURL ライフサイクル） | PhotoModal |

## ストーリーカバレッジ

| ストーリー | 実装コンポーネント |
|-----------|----------------|
| US-04（体重グラフ） | GraphPage, WeightChart, formatXAxisDate |
| US-05（タイムライン） | TimelinePage, RecordCard, PhotoThumbnail（再利用） |
| US-06（写真ギャラリー） | PhotoGalleryPage, PhotoThumbnail, PhotoModal |
